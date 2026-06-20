# Cursor + Claude Project

## SQL Query/Schema for Updates

- Refer to the db folder:
  - schema.sql for the SQL schema
  - prod_readiness.md for notes on how I would update the schema processes to be prod-ready

## Key Decisions & Trade-Offs

- Loaded the mock JSON via client-side fetch (not static import) to mirror 
how a real API call would work later
- UX improvement: added bulk selection + update since sometimes tickets are tied to the same issue, so if a resolution is reached for that singular issue, we can update all the alarms associated at once
- Used Claude and Cursor due to my familiarity and trust with the two tools

## AI Tool Usage

- Tools: Claude Sonnet 4.6, Cursor (agent mode free plan)
- Claude: planning out steps, generating prompts to use in Cursor, verification plans to ensure each step in Cursor avoided unexpected behaviour + mitigation strategies if this every occurred
  - Overrode Claude at times during environment setup if I already had some stuff already installed, such as the ESLint extension. I also went against Claude and chose Cursor for this project rather than VS Code. I have previous familiarity with Cursor from an earlier internship.
- Cursor: scaffolding, mock data generation, the filter/sort/drawer/status-update implementation, bulk select/update, styling

## Next Steps for Production

- Real backend (see db/schema.sql) instead of in-memory state
- Add in logging to be able to undo update actions
- Upgrade the AI models so I could merely stick with just Cursor itself (I was at the mercy of the free plan)

