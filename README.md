# St. Paul Grocery & Halal Market – AI Website

I built a website for my local halal market. The AI chat assistant answers questions on store hours, food prices, and the location. Visitors can book an appointment to transfer money internationally using the store's Banana Pay service. Leads are saved in a database and the store owner receives an email alert after a booking.

This is a demo project and not the store's official website.

**Live site:** https://st-paul-halal-demo.vercel.app/

## Tools

- **Build:** Lovable
- **Database:** Supabase
- **AI:** Claude API
- **Email:** Resend for lead alerts
- **Code:** GitHub
- **Deployment:** Vercel

## Three things I learned

1. **AI needs more context:** Lovable will go too far or make things up when it doesn't have enough context.
2. **API key best practices:** API keys are to be stored in Secrets on Lovable and Environment Variables on Vercel. Always ensure they don't end up in your Git repo or elsewhere.
3. **Time zone discrepancy can create bugs:** While testing the booking form I noticed appointment slots were not in Central Standard Time. As a result, some evening slots were not available to be selected.
