const Stripe = require('stripe');
const {
    saveTicketsToSupabase,
    markOrderEmailStatus,
    sendTicketsAutomatically,
    recordAmbassadorSale
} = require('./lib/process-checkout-session');
const { sendTripConfirmationEmail, sendBalanceConfirmationEmail } = require('./lib/trip-emails');

exports.handler = async function(event) {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method not allowed' };
    }

    if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_WEBHOOK_SECRET) {
        console.error('stripe-webhook: missing environment variables');
        return { statusCode: 500, body: 'Server configuration error' };
    }

    const sig = event.headers['stripe-signature'];
    if (!sig) {
        return { statusCode: 400, body: 'Missing stripe-signature header' };
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

    let stripeEvent;
    try {
        const rawBody = event.isBase64Encoded
            ? Buffer.from(event.body, 'base64').toString('utf8')
            : event.body;
        stripeEvent = stripe.webhooks.constructEvent(rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return { statusCode: 400, body: `Webhook Error: ${err.message}` };
    }

    if (stripeEvent.type !== 'checkout.session.completed') {
        return { statusCode: 200, body: JSON.stringify({ received: true }) };
    }

    const sessionSnap = stripeEvent.data.object;

    if (sessionSnap.payment_status !== 'paid') {
        return { statusCode: 200, body: JSON.stringify({ received: true }) };
    }

    // Retrieve the full session with all fields we need (the webhook payload is minimal)
    let session;
    try {
        session = await stripe.checkout.sessions.retrieve(sessionSnap.id, {
            expand: [
                'line_items.data.price.product',
                'payment_intent',
                'total_details.breakdown'
            ]
        });
    } catch (err) {
        console.error('stripe-webhook: failed to retrieve full session:', err);
        return { statusCode: 500, body: 'Failed to retrieve session' };
    }

    const lineItems = session.line_items.data;

    // Règle : ne jamais répondre 200 pour un paiement que la base n'a pas enregistré — Stripe ne réessaierait plus.
    const piId = typeof session.payment_intent === 'object' ? session.payment_intent?.id : session.payment_intent;
    const nonRapproche = quoi => console.error(`stripe-webhook: PAID BUT UNMATCHED ${quoi} — session ${session.id}, booking ${session.metadata?.booking_id || '?'}, ref ${session.metadata?.booking_ref || '?'}, ${(session.amount_total || 0) / 100}`);

    // Handle trip balance payments
    if (session.metadata && session.metadata.booking_type === 'trip_balance') {
        const supabase = require('./lib/supabase').getSupabase();
        if (!supabase) { console.error('stripe-webhook: Supabase not configured, trip balance not recorded'); return { statusCode: 500, body: 'Storage unavailable' }; }
        if (!session.metadata.booking_id) { nonRapproche('trip balance (no booking_id)'); return { statusCode: 200, body: JSON.stringify({ received: true }) }; }
        const { data: booking, error: lecture } = await supabase
            .from('trip_bookings')
            .select('price_per_person, guest_count, deposit_total, balance_paid_total, balance_stripe_payment_intent_id')
            .eq('id', session.metadata.booking_id)
            .maybeSingle();
        if (lecture) { console.error('stripe-webhook: trip balance read error:', lecture); return { statusCode: 500, body: 'Failed to read booking' }; }
        if (!booking) { nonRapproche('trip balance'); return { statusCode: 200, body: JSON.stringify({ received: true }) }; }
        // Événement renvoyé par Stripe : ce paiement est déjà compté.
        if (piId && booking.balance_stripe_payment_intent_id === piId) return { statusCode: 200, body: JSON.stringify({ received: true, duplicate: true }) };

        const amountPaid = session.amount_total || 0;
        const avant = booking.balance_paid_total || 0;
        const newBalancePaidTotal = avant + amountPaid;
        const totalTripCost = booking.price_per_person * booking.guest_count;
        const isFullyPaid = newBalancePaidTotal >= (totalTripCost - (booking.deposit_total || 0));
        const updatePayload = { balance_paid_total: newBalancePaidTotal, balance_stripe_payment_intent_id: piId, updated_at: new Date().toISOString() };
        if (isFullyPaid) {
            updatePayload.balance_payment_status = 'paid';
            updatePayload.balance_paid_at = new Date().toISOString();
        }
        // Écriture conditionnelle : si un autre paiement a modifié le total entre-temps, 0 ligne → 500 et Stripe réessaie.
        let maj = supabase.from('trip_bookings').update(updatePayload).eq('id', session.metadata.booking_id);
        maj = booking.balance_paid_total == null ? maj.is('balance_paid_total', null) : maj.eq('balance_paid_total', avant);
        const { data: lignes, error: balanceUpdateError } = await maj.select('id');
        if (balanceUpdateError || !lignes || !lignes.length) {
            console.error('stripe-webhook: trip balance update error:', balanceUpdateError || 'concurrent update');
            return { statusCode: 500, body: 'Failed to record balance payment' };
        }
        console.log('stripe-webhook: trip balance payment recorded:', session.metadata.booking_ref, `$${(amountPaid / 100).toFixed(2)}`);
        if (isFullyPaid) {
            try { await sendBalanceConfirmationEmail(supabase, session.metadata.booking_id); }
            catch (err) { console.error('stripe-webhook: balance confirmation email error:', err); }
        }
        return { statusCode: 200, body: JSON.stringify({ received: true }) };
    }

    // Handle trip payments (deposit or full)
    if (session.metadata && session.metadata.booking_type === 'trip') {
        const supabase = require('./lib/supabase').getSupabase();
        if (!supabase) { console.error('stripe-webhook: Supabase not configured, trip payment not recorded'); return { statusCode: 500, body: 'Storage unavailable' }; }
        if (!session.metadata.booking_id) { nonRapproche('trip (no booking_id)'); return { statusCode: 200, body: JSON.stringify({ received: true }) }; }
        const isFullPayment = session.metadata.payment_type === 'full';
        const updatePayload = {
            payment_status: 'paid',
            stripe_payment_intent_id: piId,
            paid_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
        if (isFullPayment) {
            // Mark balance as paid too — no separate balance collection needed
            updatePayload.balance_payment_status = 'paid';
            updatePayload.balance_paid_total = session.amount_total || 0;
            updatePayload.balance_paid_at = new Date().toISOString();
        }
        const { data: lignes, error: tripUpdateError } = await supabase
            .from('trip_bookings')
            .update(updatePayload)
            .eq('id', session.metadata.booking_id)
            .select('id');
        if (tripUpdateError) {
            console.error('stripe-webhook: trip booking update error:', tripUpdateError);
            return { statusCode: 500, body: 'Failed to record trip payment' };
        }
        // Réservation supprimée pendant le paiement : l'argent est pris, il faut le voir dans les journaux.
        if (!lignes || !lignes.length) { nonRapproche('trip'); return { statusCode: 200, body: JSON.stringify({ received: true }) }; }
        console.log('stripe-webhook: trip booking confirmed:', session.metadata.booking_ref);
        try { await sendTripConfirmationEmail(supabase, session.metadata.booking_id); }
        catch (err) { console.error('stripe-webhook: trip confirmation email error:', err); }
        return { statusCode: 200, body: JSON.stringify({ received: true }) };
    }

    // Save order + tickets to Supabase
    let storage;
    try {
        storage = await saveTicketsToSupabase(session, lineItems);
    } catch (err) {
        console.error('stripe-webhook: saveTicketsToSupabase error:', err);
        // Return 500 so Stripe retries the webhook
        return { statusCode: 500, body: 'Failed to save tickets' };
    }
    if (!storage || !storage.stored) {
        console.error('stripe-webhook: order not stored —', storage && storage.reason, '— session', session.id);
        return { statusCode: 500, body: 'Failed to save tickets' };
    }

    // Record ambassador sale (fire and forget — don't block or retry on failure)
    try {
        await recordAmbassadorSale(stripe, session, storage);
    } catch (err) {
        console.error('stripe-webhook: recordAmbassadorSale error:', err);
    }

    // Send ticket emails
    const order = storage.order || {
        customer_email: session.customer_details && session.customer_details.email,
        ticket_email_sent_at: null
    };
    const sourceTickets = storage.stored ? storage.tickets : [];

    // getBaseUrl in send-ticket-email falls back to SITE_URL when headers are empty,
    // which is always set on Netlify — so this minimal event object is safe
    const netlifyEvent = { headers: {} };

    try {
        await sendTicketsAutomatically(netlifyEvent, order, sourceTickets);
    } catch (emailError) {
        console.error('stripe-webhook: ticket email error:', emailError);
        if (order.id) {
            try { await markOrderEmailStatus(order.id, { ticket_email_error: emailError.message || 'Unable to send ticket email.' }); }
            catch (err) { console.error('stripe-webhook: could not record the email error:', err.message); }
        }
        // 500 : Stripe réessaie ; l'envoi est réservé de façon atomique, donc pas de doublon.
        return { statusCode: 500, body: 'Ticket email failed' };
    }

    return { statusCode: 200, body: JSON.stringify({ received: true }) };
};

