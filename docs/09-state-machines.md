# 9. Enquiry Lifecycle State Machine

Because payments and fulfillment are arranged directly between the customer and owner via WhatsApp or Instagram, an initiated enquiry is **never** represented as a verified order or paid transaction until the owner manually confirms it.

```mermaid
stateDiagram-v2
    [*] --> enquiry_initiated : Customer Opens WhatsApp / Instagram Enquiry
    enquiry_initiated --> contact_received : Owner Receives Message
    enquiry_initiated --> cancelled : No Follow-up / Expired
    contact_received --> confirmed : Owner Confirms Availability & Payment
    contact_received --> cancelled : Declined / Unavailable
    confirmed --> in_progress : Crafting Started
    in_progress --> completed : Dispatched / Delivered
    confirmed --> cancelled : Cancelled by Owner / Customer
```

| Status | Label | Meaning |
| :--- | :--- | :--- |
| `enquiry_initiated` | Enquiry initiated | Customer generated a structured enquiry & opened WhatsApp/Instagram (message not yet verified as received) |
| `contact_received` | Contact received | Owner saw the customer's DM/WhatsApp message |
| `confirmed` | Confirmed | Owner manually confirmed availability, delivery fee, and payment |
| `in_progress` | In progress | Handmade crafting & packing underway |
| `completed` | Completed | Order delivered/completed |
| `cancelled` | Cancelled | Enquiry closed without proceeding |
