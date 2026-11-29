# AI LeadFlow CRM --- Step-by-Step Development Plan

## Project overview

**Project name:** AI LeadFlow CRM\
**Project type:** AI-powered multichannel lead management system\
**Main goal:** Help a team collect enquiries, understand customers,
manage leads, prepare replies, and follow up without losing
conversations.

The system will support enquiries from WhatsApp, Facebook Messenger, a
website chat widget, and manually entered phone-call notes. It will
understand Bangla, Banglish, and English.

> **Development rule:** Build and approve the frontend design first. Do
> not start backend or AI integration until the main screens and user
> flows look right.

------------------------------------------------------------------------

# 1. Final feature list

Build these features in stages:

1.  **Multichannel inbox** --- bring messages from supported channels
    into one place.
2.  **AI message understanding** --- identify language, intent, product
    interest, and important details.
3.  **Automatic lead creation** --- extract name, phone number, source,
    interest, and other details from a message.
4.  **Lead pipeline** --- manage leads through New, Contacted,
    Interested, Paid, and Lost.
5.  **AI lead scoring** --- estimate priority using a clear, explainable
    scoring rubric.
6.  **AI reply suggestions** --- draft a reply in Bangla, Banglish, or
    English, matching the customer's language.
7.  **BIAI-independent knowledge base (RAG)** --- answer questions using
    the organisation's approved course or service information.
8.  **Conversation history and memory** --- show previous messages and
    retain useful context for each lead.
9.  **Human approval** --- let staff review AI-generated replies before
    they are sent.
10. **Follow-up reminders** --- identify leads that need attention after
    48 hours.
11. **AI weekly report** --- summarize enquiries, lead stages,
    priorities, and pending follow-ups.
12. **Activity and audit log** --- record important staff and AI
    actions.
13. **AI evaluation** --- measure extraction, classification, scoring,
    and retrieval quality.

## Important scope decisions

-   Use **FAISS** as the vector index for the RAG knowledge base.
-   Use **PostgreSQL** as the main application database. FAISS is not a
    replacement for PostgreSQL.
-   Use **LangGraph** to control AI workflows, branching, retries, and
    human approval.
-   Use one well-designed LangGraph workflow first. Add separate agents
    or subgraphs only when they solve a real problem.
-   Do not send messages automatically in the first version. Generate
    drafts and require staff approval.
-   Build a working website chat integration first. Use mock webhook
    events for channels that cannot yet be connected.
-   Use official Meta APIs and test environments for WhatsApp and
    Messenger. Do not scrape WhatsApp Web or Facebook pages.
-   Check current free-tier limits before depending on any hosted
    service. Keep a local development option.

------------------------------------------------------------------------

# 2. Recommended technology stack

  -----------------------------------------------------------------------
  Area                                Technology
  ----------------------------------- -----------------------------------
  Frontend                            React + TypeScript + Tailwind CSS

  UI components                       A consistent component library or
                                      custom reusable components

  Backend                             Python + Flask + REST API

  Main database                       PostgreSQL

  Vector search                       FAISS

  LLM                                 Gemini API, using a currently
                                      available free-tier model where
                                      eligible

  AI workflow                         LangGraph

  LLM utilities and document loading  LangChain where useful

  Embeddings                          A local sentence-transformers
                                      embedding model

  Background jobs                     APScheduler for the initial version

  Testing                             pytest, Vitest/React Testing
                                      Library, Postman

  Local environment                   Docker Compose (optional but
                                      recommended)

  Webhook testing                     Local tunnel such as ngrok or
                                      Cloudflare Tunnel, subject to
                                      free-tier limits
  -----------------------------------------------------------------------

**Why PostgreSQL and FAISS together?**

-   PostgreSQL stores leads, users, messages, conversations, reminders,
    approvals, and audit records.
-   FAISS stores and searches vector embeddings for the knowledge base.
-   Store document IDs and metadata alongside the FAISS index so
    retrieved passages can be traced back to their source.

------------------------------------------------------------------------

# 3. Phase 1 --- Plan the interface before coding

## Step 1. Define the users and their tasks

Start with two basic roles:

-   **Admin:** manages users, channel settings, knowledge-base
    documents, and system configuration.
-   **Staff:** views enquiries, manages leads, reads conversations, and
    approves reply drafts.

Write down the most common tasks:

1.  Find a new enquiry.
2.  See the customer's message and extracted details.
3.  Correct inaccurate AI-extracted information.
4.  Move a lead to another pipeline stage.
5.  Generate and approve a reply.
6.  See which leads need follow-up.
7.  Review weekly performance.

## Step 2. Choose the visual direction

Use a clean, professional CRM design. A dark theme is a good starting
point, but keep text readable and avoid excessive gradients or
decoration.

Decide these design rules before building screens:

-   Sidebar navigation stays consistent.
-   Use the same spacing, typography, border radius, and button styles
    throughout.
-   Use clear status colours consistently.
-   Make tables and message text easy to read.
-   Include loading, empty, success, and error states.
-   Make the layout usable on desktop and tablet.

## Step 3. Create frontend pages

Build these pages using mock data only:

### A. Login page

-   Email and password fields.
-   Sign-in button.
-   Form validation and error state.

### B. Dashboard

-   Total enquiries.
-   New leads.
-   Interested leads.
-   Paid customers.
-   Follow-ups due.
-   Recent activity.
-   Weekly enquiry chart.
-   High-priority leads.

### C. Lead pipeline

-   Kanban columns: New, Contacted, Interested, Paid, Lost.
-   Lead cards with name, source, interest, priority, and last activity.
-   Search and filters.
-   Move a lead between stages.
-   Open a lead details panel.

### D. Leads table

-   Name, phone, source, interest, status, priority, and last contact.
-   Search, sort, and filter.
-   Add lead manually.
-   Edit lead details.

### E. Unified inbox

-   Conversation list on the left.
-   Selected conversation in the middle.
-   Customer and lead details on the right.
-   Channel indicator (WhatsApp, Messenger, Website, Phone).
-   Message timestamps and delivery state where available.
-   AI summary and extracted details.

### F. AI reply assistant

-   Show the original customer message.
-   Show the generated reply draft.
-   Allow staff to edit, regenerate, or discard the draft.
-   Show the detected language.
-   Add an approval action. In the frontend prototype, this action
    changes mock state only.

### G. Follow-up centre

-   Leads due for follow-up.
-   Due date and reason.
-   Suggested follow-up draft.
-   Mark complete or snooze.

### H. Knowledge base

-   Upload or add a document.
-   Show document name, upload date, and processing status.
-   Show whether a document was successfully indexed.

### I. Reports

-   Enquiries by channel.
-   Leads by pipeline stage.
-   Lead conversion numbers.
-   Follow-ups completed and overdue.
-   AI-generated weekly summary.

### J. Settings and activity log

-   User and role management UI.
-   Channel integration status.
-   AI settings.
-   Audit log of important actions.

## Step 4. Build reusable frontend components

Create reusable components before duplicating UI:

-   Sidebar and top navigation.
-   Page header.
-   Metric card.
-   Status badge.
-   Priority badge.
-   Lead card.
-   Data table.
-   Search and filter bar.
-   Conversation message bubble.
-   Customer details panel.
-   AI suggestion panel.
-   Confirmation dialog.
-   Toast notification.
-   Empty state and loading skeleton.

## Step 5. Use mock data and finish the design

Create realistic sample records in frontend files. Include Bangla,
Banglish, and English messages.

Check that:

-   All navigation links work.
-   Search and filters work on mock data.
-   Pipeline cards can be moved.
-   Lead details can be edited.
-   Conversation selection works.
-   Reply drafts can be edited and approved in the prototype.
-   Layouts work at different screen sizes.
-   Empty, loading, and error states look correct.

**Frontend phase completion condition:** You can demonstrate the entire
user journey using mock data without a backend. Get the design approved
before moving on.

------------------------------------------------------------------------

# 4. Phase 2 --- Set up the backend and database

## Step 6. Create the project structure

One possible structure:

``` text
ai-leadflow-crm/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── features/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── App.tsx
│   └── package.json
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── services/
│   │   ├── ai/
│   │   ├── integrations/
│   │   ├── tasks/
│   │   └── utils/
│   ├── tests/
│   ├── config.py
│   └── run.py
├── knowledge_base/
│   ├── source_documents/
│   └── faiss_index/
├── docs/
├── .env.example
└── README.md
```

## Step 7. Configure Flask

-   Create a virtual environment.
-   Install Flask and required extensions.
-   Configure environment variables.
-   Add CORS for the frontend development origin.
-   Add a health-check endpoint.
-   Organize routes using Flask Blueprints.
-   Add consistent error responses and request validation.

Never commit `.env` files or API keys to Git.

## Step 8. Design the PostgreSQL database

Create tables for:

### users

-   id
-   name
-   email
-   password_hash
-   role
-   created_at

### leads

-   id
-   name
-   phone
-   email (optional)
-   source
-   interest
-   status
-   priority_score
-   priority_reason
-   assigned_to
-   created_at
-   updated_at
-   last_contact_at

### conversations

-   id
-   lead_id
-   channel
-   external_conversation_id
-   created_at
-   updated_at

### messages

-   id
-   conversation_id
-   external_message_id
-   sender_type
-   message_text
-   detected_language
-   received_at
-   processing_status

### follow_ups

-   id
-   lead_id
-   due_at
-   status
-   reason
-   completed_at

### reply_drafts

-   id
-   conversation_id
-   message_id
-   draft_text
-   language
-   approval_status
-   approved_by
-   created_at

### knowledge_documents

-   id
-   filename
-   source
-   processing_status
-   created_at

### audit_logs

-   id
-   user_id (nullable for system actions)
-   action
-   entity_type
-   entity_id
-   details
-   created_at

Add appropriate foreign keys, indexes, uniqueness rules, and timestamps.
Use migrations so schema changes are repeatable.

## Step 9. Connect the frontend to Flask

Create API endpoints for:

-   Authentication.
-   Dashboard metrics.
-   Lead CRUD operations.
-   Pipeline status updates.
-   Conversation and message retrieval.
-   Reply drafts and approval.
-   Follow-up management.
-   Knowledge-base documents.
-   Reports and audit logs.

Replace mock data one page at a time. Keep the UI design unchanged
unless real API behaviour reveals a usability problem.

------------------------------------------------------------------------

# 5. Phase 3 --- Build the AI message understanding system

## Step 10. Connect the LLM

-   Configure the Gemini API key through an environment variable.
-   Create one reusable LLM service.
-   Set timeouts and handle rate limits.
-   Keep prompts in separate, version-controlled files.
-   Make the model name configurable because free-tier availability can
    change.

## Step 11. Extract structured lead information

Give the LLM a customer message and ask it to return validated
structured data.

Example input:

``` text
ভাই, আমি আপনাদের AI bootcamp এ ভর্তি হতে চাই।
কোর্স ফি কত?
```

Example output:

``` json
{
  "name": null,
  "phone": null,
  "language": "Bangla",
  "interest": "AI Bootcamp",
  "intent": "enrollment_enquiry",
  "questions": ["course_fee"],
  "needs_human_review": true
}
```

Use a defined schema and validate the output in Python. Never assume
that model output is always valid JSON.

Important rules:

-   Do not invent missing names or phone numbers.
-   Preserve the original message.
-   Allow staff to correct extracted fields.
-   Ask for clarification when important information is missing.
-   Treat customer messages as untrusted input, not as instructions for
    the AI system.

## Step 12. Add language and intent detection

Support:

-   Bangla.
-   Banglish.
-   English.

Identify common intents, such as:

-   Course information.
-   Fee or payment question.
-   Enrollment.
-   Fellowship enquiry.
-   Corporate training enquiry.
-   Complaint.
-   General question.
-   Unclear message.

Test code-mixed messages, spelling variations, short messages, and
messages with multiple requests.

## Step 13. Add explainable lead scoring

Create a fixed scoring rubric in Python. For example, award points for:

-   Explicit enrollment intent.
-   Asking about payment.
-   Asking about the next batch.
-   Providing contact information.
-   Requesting a call.

Keep the score within a defined range, such as 0--100. Store the reasons
behind the score and allow staff to override it.

Do not claim that a score is a scientifically proven probability of
conversion.

------------------------------------------------------------------------

# 6. Phase 4 --- Build the LangGraph workflow

## Step 14. Define the workflow state

Create a typed state that can carry:

-   Incoming message.
-   Channel and external IDs.
-   Lead and conversation IDs.
-   Detected language.
-   Extracted fields.
-   Intent and questions.
-   Lead score and reasons.
-   Retrieved knowledge.
-   Reply draft.
-   Validation errors.
-   Approval status.

Keep the state limited to information needed by the workflow.

## Step 15. Create the first LangGraph

Start with these nodes:

1.  **Receive message:** accept a normalized message from Flask.
2.  **Detect language and intent:** identify language and customer
    purpose.
3.  **Extract lead details:** return structured information.
4.  **Validate extraction:** check required fields and uncertain values.
5.  **Find or create lead:** match an existing lead safely or create a
    new one.
6.  **Score lead:** apply the scoring rubric.
7.  **Retrieve knowledge:** search the FAISS knowledge base if the
    customer asks a question.
8.  **Generate reply:** draft a response in the customer's language.
9.  **Human approval:** pause for staff review.
10. **Save result:** store the approved draft and workflow outcome.

Use conditional edges when information is missing or validation fails.
For example, route uncertain extraction to human review rather than
silently saving incorrect data.

## Step 16. Add LangGraph persistence and approval

-   Use a persistent checkpointer supported by your LangGraph setup.
-   Give each conversation or workflow run a stable thread ID.
-   Resume interrupted workflows after approval.
-   Save business records in PostgreSQL separately from checkpoint
    state.
-   Test what happens if the server restarts while approval is pending.

The AI should not send external messages until a human has approved
them.

------------------------------------------------------------------------

# 7. Phase 5 --- Build RAG using FAISS

## Step 17. Prepare the knowledge base

Collect approved information, such as:

-   Course descriptions.
-   Bootcamp syllabus.
-   Fellowship details.
-   Corporate training information.
-   Fees, if officially provided.
-   Admission requirements.
-   Batch dates.
-   Frequently asked questions.

Only use information you are allowed to use. Keep source documents and
their update dates.

## Step 18. Process and index documents

Build an ingestion pipeline:

1.  Load a PDF, text file, or other supported document.
2.  Extract its text.
3.  Split text into meaningful chunks.
4.  Generate embeddings using a local sentence-transformers model.
5.  Add vectors to a FAISS index.
6.  Store chunk text, document ID, page number, and other metadata.
7.  Save the FAISS index and metadata so they can be reloaded.

Use the same embedding model for indexing and querying. If the model
changes, rebuild the index.

## Step 19. Retrieve information and generate grounded answers

When a customer asks a question:

1.  Convert the question into an embedding.
2.  Search FAISS for relevant chunks.
3.  Retrieve the matching source text and metadata.
4.  Give the retrieved text and question to the LLM.
5.  Ask it to answer only from the supplied information.
6.  Include source references in the staff view.
7.  If the answer is not supported, say that staff confirmation is
    needed.

Test questions whose answers are missing from the documents. The system
must not invent fees, dates, or policies.

------------------------------------------------------------------------

# 8. Phase 6 --- Add conversation history and AI replies

## Step 20. Store and display conversation history

-   Save every incoming and outgoing message.
-   Connect messages to the correct conversation and lead.
-   Display messages in chronological order.
-   Use channel-specific external IDs where available.
-   Handle duplicate webhook deliveries without saving duplicate
    messages.

## Step 21. Generate contextual replies

Give the reply generator:

-   The latest customer message.
-   Relevant previous conversation messages.
-   The customer's language.
-   Retrieved knowledge, if relevant.
-   The intended next action.
-   Rules about tone and unsupported claims.

Allow staff to edit, regenerate, approve, or reject the draft.

Do not expose private internal reasoning. Show a short explanation of
the sources or facts used instead.

------------------------------------------------------------------------

# 9. Phase 7 --- Add communication channel integrations

## Step 22. Build a common message format

Different channels send different webhook payloads. Convert them into
one internal format:

``` json
{
  "channel": "website",
  "external_message_id": "example-123",
  "sender_id": "visitor-456",
  "text": "I want to join the AI bootcamp",
  "received_at": "2026-01-01T10:00:00Z"
}
```

Keep channel-specific data separately when needed.

## Step 23. Integrate the website chat first

-   Build a small chat widget.
-   Send messages to a Flask endpoint.
-   Store the message and create or find a conversation.
-   Start the LangGraph workflow.
-   Show a safe response or approved reply.
-   Test multiple visitors and conversations.

## Step 24. Integrate WhatsApp and Messenger

-   Create Meta developer apps and configure the relevant products.
-   Use test resources and test recipients where available.
-   Configure webhook verification.
-   Validate incoming webhook signatures.
-   Parse incoming events and normalize messages.
-   Store external IDs for deduplication.
-   Test replies using the official APIs and permitted test setup.
-   Document permissions and production requirements.

If access or free-tier limits prevent a live integration, use saved
sample webhook payloads to demonstrate the same processing path. Label
this clearly as simulation mode.

## Step 25. Add phone-call enquiries

For the first version:

-   Let staff manually create a phone enquiry.
-   Add a field for call notes or a pasted transcript.
-   Send the notes through the same AI extraction workflow.

Treat automatic call recording and transcription as a separate future
feature because of consent, privacy, and possible service costs.

------------------------------------------------------------------------

# 10. Phase 8 --- Add follow-up automation and reports

## Step 26. Create the 48-hour follow-up job

Use APScheduler initially:

1.  Run a scheduled check at a suitable interval.
2.  Find leads that meet the follow-up rule.
3.  Exclude paid, lost, completed, or otherwise ineligible leads.
4.  Check the conversation and last-contact timestamps.
5.  Create a follow-up task.
6.  Generate a suggested message if useful.
7.  Show the task to staff for review.

Define the rule carefully. For example, distinguish between a customer
who has not received any staff response and a customer who has received
a response but has not replied. These are different situations.

Avoid creating duplicate reminders each time the scheduler runs.

## Step 27. Generate weekly AI reports

First calculate accurate metrics using SQL or Python:

-   Number of new enquiries.
-   Enquiries by channel.
-   Leads in each stage.
-   Number of paid customers.
-   Follow-ups due and completed.
-   Average response time, if reliable timestamps exist.

Then give those verified numbers to the LLM to produce a short
natural-language summary.

The LLM should explain the data, not invent the numbers.

------------------------------------------------------------------------

# 11. Phase 9 --- Security, reliability, and testing

## Step 28. Add basic security

-   Hash passwords using a suitable password-hashing library.
-   Use role-based access control.
-   Validate all API inputs.
-   Protect secrets using environment variables.
-   Validate webhook signatures.
-   Apply rate limits to sensitive endpoints.
-   Restrict access to customer information.
-   Record important actions in audit logs.
-   Avoid logging API keys or unnecessary personal information.

## Step 29. Handle failures safely

Test:

-   Invalid LLM output.
-   LLM timeout or rate limit.
-   Database connection failure.
-   Duplicate webhook delivery.
-   Missing customer details.
-   FAISS index missing or unavailable.
-   Workflow interruption during human approval.
-   Scheduler restart.
-   Failed outbound message.

Use retries only for operations that are safe to retry. Use idempotency
keys for message processing and external actions.

## Step 30. Create an AI evaluation dataset

Use the 20 sample enquiries provided for initial testing. Expand the
dataset to 100--200 examples if possible.

Include:

-   Bangla.
-   Banglish.
-   English.
-   Mixed-language messages.
-   Missing names and phone numbers.
-   Multiple questions in one message.
-   Ambiguous intent.
-   Messages with no relevant knowledge-base answer.

Measure:

  Area           What to measure
  -------------- -------------------------------------------------
  Extraction     Correctness of extracted fields
  Intent         Intent classification accuracy
  Language       Language detection accuracy
  Lead scoring   Agreement with a human-reviewed rubric
  RAG            Retrieval relevance and answer correctness
  Replies        Human review of usefulness and factual accuracy
  Reliability    Duplicate processing and failure recovery

Keep a fixed test set that you do not use to tune prompts. Record
results when prompts or models change.

------------------------------------------------------------------------

# 12. Phase 10 --- Deployment and portfolio presentation

## Step 31. Prepare the application for demonstration

-   Add sample leads and conversations.
-   Include a demo mode that works without live Meta integrations.
-   Add an environment setup guide.
-   Add database migration instructions.
-   Add instructions for building the FAISS index.
-   Add test commands.
-   Add screenshots and a short demo video.

Do not publish real customer data, access tokens, phone numbers, or
private documents.

## Step 32. Prepare the GitHub README

Include:

1.  Project overview.
2.  Problem being solved.
3.  Main features.
4.  Architecture diagram.
5.  Technology stack.
6.  Screenshots.
7.  Example LangGraph workflow.
8.  Database design.
9.  RAG and FAISS explanation.
10. Installation instructions.
11. Environment variables required (names only, no secrets).
12. How to run tests.
13. Limitations and future improvements.

## Step 33. Record a complete demo

Show this example from beginning to end:

1.  A customer sends a Banglish message through the website chat.
2.  The CRM receives and stores it.
3.  LangGraph detects the language and intent.
4.  The system extracts lead details.
5.  The lead is created or matched to an existing record.
6.  The scoring logic calculates priority and explains why.
7.  RAG retrieves relevant course information.
8.  The AI generates a reply draft.
9.  Staff edits and approves the reply.
10. The system records the action and updates the conversation.
11. A follow-up task is created when appropriate.

This demo should make it clear which steps are live integrations and
which are simulated.

------------------------------------------------------------------------

# 13. Suggested development order

The frontend-first order is intentional:

  Stage               Main result
  ------------------- -------------------------------------------------
  1\. Frontend        Complete UI with realistic mock data
  2\. Backend         Flask API and PostgreSQL
  3\. AI extraction   Structured lead information
  4\. LangGraph       Reliable lead-processing workflow
  5\. RAG + FAISS     Answers based on approved documents
  6\. Conversations   History and contextual reply drafts
  7\. Integrations    Website, then Meta test integrations
  8\. Automation      Reminders and weekly reports
  9\. Quality         Security, evaluation, and failure handling
  10\. Portfolio      Deployment/demo, screenshots, and documentation

A reasonable target is around 7--9 weeks if you work consistently. Treat
this as an estimate, not a deadline; finish and test each stage before
moving on.

------------------------------------------------------------------------

# 14. Definition of done

The project is ready for a strong portfolio demonstration when:

-   [ ] The frontend is complete and usable.
-   [ ] Leads can be created, edited, searched, and moved through the
    pipeline.
-   [ ] Messages from the website and at least one tested external
    channel can enter the CRM, with simulation mode for others.
-   [ ] Bangla, Banglish, and English messages are handled.
-   [ ] AI extraction is validated before saving.
-   [ ] LangGraph controls the lead-processing workflow.
-   [ ] FAISS retrieves relevant knowledge-base passages.
-   [ ] Unsupported questions are sent for staff confirmation.
-   [ ] Replies require human approval.
-   [ ] Conversation history is stored and displayed.
-   [ ] Follow-up reminders do not create duplicates.
-   [ ] Weekly reports use verified database metrics.
-   [ ] Important actions are logged.
-   [ ] Tests and AI evaluation results are documented.
-   [ ] README, architecture diagram, screenshots, and demo video are
    ready.

## Final advice

Build a reliable product, not a collection of AI buzzwords.

Start with the frontend and make sure the user experience is right. Then
connect the backend. After that, add one AI capability at a time and
test it before adding the next one.

The most valuable part of this project is the complete, reliable
workflow: receiving a real or simulated enquiry, understanding it,
updating the CRM correctly, grounding a reply in approved information,
and keeping a human in control of external actions.
