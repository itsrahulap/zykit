import type { Topic } from "../../types/content";
import { md } from "./md";

export const awsAdvancedTopics: Topic[] = [
  {
    id: "security-services",
    title: "AWS Security Services",
    level: "advanced",
    description: "Organizations and SCPs, Artifact, Shield, WAF, KMS and CloudHSM, Inspector, GuardDuty, Security Hub, Macie, plus zero trust, cryptography and compliance basics.",
    explanation: md(
      "**Governance and compliance**: **Organizations** manages many accounts with OUs, consolidated billing and **service control policies (SCPs)**, which set *maximum* permissions and never grant access. **Artifact** is the portal for AWS compliance reports (SOC, PCI, ISO) and agreements such as a HIPAA BAA; not CodeArtifact (packages). **Audit Manager** collects evidence for frameworks like SOC 2 but does not make you compliant.",
      "**Protecting against attacks**: **Shield Standard** is free, automatic **layer 3/4** DDoS protection; **Shield Advanced** (paid) adds the Shield Response Team, DDoS cost protection and an SLA. **WAF** is a **layer 7** web application firewall whose Web ACLs block SQL injection, XSS, bad IPs and bots; it attaches to CloudFront, ALB, API Gateway, AppSync and Cognito, **not** a Network Load Balancer. **Network Firewall** protects VPCs; **Firewall Manager** applies rules across an organization.",
      "**Protecting data**: **KMS** is the managed, multi-tenant key service (**FIPS 140-3 Level 3**) using **envelope encryption**: a data key encrypts data, the KMS key encrypts the data key. **CloudHSM** gives **dedicated, single-tenant** HSMs you control, at far higher cost. **Secrets Manager** rotates passwords and API keys; **ACM** issues and renews TLS certificates; **Macie** finds sensitive data in S3.",
      "**Detecting threats**: **GuardDuty** (opt-in) analyses **CloudTrail, VPC Flow Logs and DNS logs** for threats; **Inspector** scans EC2, ECR images and Lambda for vulnerabilities; **Detective** investigates a finding's root cause; **Security Hub CSPM** scores posture against standards like CIS and aggregates findings.",
      "**Identity and sharing**: **IAM Identity Center** (workforce single sign-on across accounts, with an external IdP or Active Directory); **Cognito** (your app's customers); **Directory Service** (managed Microsoft AD); **RAM** (share subnets across accounts).",
      "**Concepts**: **zero trust** (never trust, always verify; identity is the perimeter; **Verified Access** gives VPN-less access to internal apps); **defense in depth** (layered controls); **CIA triad** (confidentiality, integrity, availability); symmetric (AES) vs asymmetric (RSA) encryption; hashing is one-way, so salt passwords and avoid MD5; TLS protects data in transit. Compliance names: ISO 27001, SOC 1/2/3, PCI DSS (cards), HIPAA (US health), FedRAMP (US government), GDPR (EU). **Penetration testing** of your own EC2, RDS or Lambda needs no approval; DoS and flooding are prohibited.",
    ),
    analogy:
      "Securing an account is like running a museum. SCPs are museum-wide rules no gallery can override, Shield and WAF are the entrance barriers, KMS holds the display-case keys, Inspector checks locks, GuardDuty is the camera system, Macie finds unlabeled valuables and Security Hub is the control room.",
    examples: [
      {
        title: "A service control policy (guardrail)",
        language: "json",
        code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyOutsideApprovedRegions",
      "Effect": "Deny",
      "NotAction": ["iam:*", "organizations:*", "route53:*", "cloudfront:*", "support:*"],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": { "aws:RequestedRegion": ["eu-west-1", "eu-central-1"] }
      }
    },
    {
      "Sid": "ProtectCloudTrail",
      "Effect": "Deny",
      "Action": ["cloudtrail:StopLogging", "cloudtrail:DeleteTrail"],
      "Resource": "*"
    }
  ]
}`,
        explanation: "Attached to an OU, this limits every account in it to two Regions and stops anyone, even admins, from switching off auditing.",
      },
      {
        title: "Encrypt with KMS",
        language: "bash",
        code: `KEY=$(aws kms create-key --description "app data key" --query KeyMetadata.KeyId --output text)
aws kms create-alias --alias-name alias/app-data --target-key-id "$KEY"

aws s3api put-bucket-encryption --bucket zykit-demo-bucket-12345 \\
  --server-side-encryption-configuration '{
    "Rules":[{"ApplyServerSideEncryptionByDefault":{"SSEAlgorithm":"aws:kms","KMSMasterKeyID":"alias/app-data"}}]
  }'`,
      },
      {
        title: "Which service?",
        language: "text",
        code: `Question                                              Service
----------------------------------------------------  ----------------
Where do I download AWS's SOC / ISO reports?          Artifact
Stop a Region or service across 50 accounts?          Organizations SCP
Block SQL injection on my website?                    WAF
Absorb a volumetric DDoS attack?                      Shield
Manage encryption keys?                               KMS
Find personal data stored in S3?                      Macie
Scan EC2 / images for known vulnerabilities?          Inspector
Detect odd API calls or crypto-mining traffic?        GuardDuty
See all findings in one dashboard?                    Security Hub`,
      },
    ],
    howItWorks: md(
      "**SCP evaluation**: an action is allowed only if the account's IAM permissions allow it *and* no SCP on the path from the organization root to the account blocks it. **Envelope encryption** in KMS: a KMS key encrypts a small data key, and the data key encrypts your data. Services do this for you.",
      "Detection services run all the time. GuardDuty reads CloudTrail, VPC flow logs and DNS logs. Inspector scans on events like new images. Macie samples S3 contents. Findings go to Security Hub for triage and can trigger automatic responses through EventBridge and Lambda.",
    ),
    diagram: `   Organization root
      |-- OU: Prod  ----- SCPs (max permissions)
      |      '-- accounts
      '-- OU: Dev
  Edge:   Shield + WAF  -->  CloudFront / ALB
  Data:   KMS keys  -->  S3 / EBS / RDS encryption
  Detect: GuardDuty + Inspector + Macie --> Security Hub --> alerts`,
    whyItExists: md(
      "Attacks, mistakes and compliance demands grow with scale. Central guardrails and automatic detection let small teams protect many accounts the same way, without relying on every engineer remembering everything.",
    ),
    whenToUse: md(
      "Use Organizations from the start for a multi-account setup, encrypt by default with KMS, put WAF and Shield in front of public apps, and turn on GuardDuty, Inspector and Security Hub as baseline detection.",
    ),
    whenNotToUse: md(
      "Do not use SCPs to grant permissions (they only restrict). Shield Advanced is overkill for low-risk internal apps. A WAF is not a substitute for fixing vulnerable code.",
    ),
    commonMistakes: [
      "Thinking an SCP gives users access.",
      "Confusing Inspector (vulnerabilities in workloads), GuardDuty (threat detection), and Macie (sensitive data).",
      "Assuming Shield Advanced is required to get basic DDoS protection, or expecting Shield Standard to stop layer 7 attacks (that needs WAF).",
      "Mixing up Cognito (your app's customers) with IAM Identity Center (your workforce).",
      "Repeating the old rule \"KMS is FIPS Level 2, CloudHSM is Level 3\" - KMS HSMs are now FIPS 140-3 Level 3; the real difference is multi-tenant vs single-tenant control.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Match each to its job: Artifact, KMS, WAF, Macie, GuardDuty, Inspector." },
      { difficulty: "Medium", prompt: "Write an SCP that prevents leaving the organization and explain why attaching it at an OU is safer than at each account." },
      { difficulty: "Medium", prompt: "A regulator requires that only your company can ever access the encryption keys, on dedicated hardware. Choose between KMS and CloudHSM and explain the trade-offs." },
      { difficulty: "Hard", prompt: "GuardDuty reports an EC2 instance contacting a known malicious IP. Outline a response: isolate, investigate with logs, rotate credentials, remediate." },
      { difficulty: "Hard", prompt: "Design a zero trust access setup for 20 accounts: IAM Identity Center with an external IdP, SCPs, IAM conditions requiring MFA, and Verified Access for an internal web app." },
    ],
    interviewQuestions: [
      { question: "What is an SCP?", answer: "A policy in AWS Organizations that sets the maximum available permissions for accounts in an OU or the organization; it does not grant permissions." },
      { question: "Shield Standard vs Advanced?", answer: "Standard is automatic and free for all customers against common network and transport layer attacks. Advanced is paid and adds extended protections, 24/7 response team access and cost protection." },
      { question: "What does KMS do?", answer: "Creates, stores and controls cryptographic keys used to encrypt data in AWS services and applications." },
      { question: "Exam-style: Which service finds sensitive data such as PII in S3?", answer: "Amazon Macie." },
      { question: "Exam-style: Which service rotates database credentials automatically?", answer: "AWS Secrets Manager." },
      { question: "Exam-style: Which service analyses CloudTrail events, VPC Flow Logs and DNS logs to detect malicious activity?", answer: "Amazon GuardDuty." },
      { question: "Exam-style: Which service continuously scans EC2 instances, ECR images and Lambda functions for software vulnerabilities?", answer: "Amazon Inspector." },
      { question: "Do you need AWS approval to pen-test your own EC2 instances?", answer: "No, for the listed approved services you can test without prior approval, but DoS, flooding and Route 53 zone walking are prohibited." },
    ],
    prerequisites: ["iam-basics", "network-security", "shared-responsibility-model"],
    relatedTopics: ["monitoring-and-auditing", "pricing-and-billing", "well-architected-framework", "block-file-object-storage", "governance-and-management"],
    keywords: ["organizations", "scp", "shield", "waf", "kms", "inspector", "guardduty", "security hub", "macie", "artifact", "encryption", "ddos", "secrets manager", "acm", "cloudhsm", "cognito", "detective", "firewall manager", "network firewall", "ram", "directory service", "active directory", "security hub cspm", "audit manager", "zero trust", "defense in depth", "cia triad", "hashing", "salt", "fips 140", "hsm", "envelope encryption", "penetration testing", "compliance", "soc 2", "pci dss", "hipaa", "iam identity center", "verified access", "owasp"],
  },

  {
    id: "pricing-and-billing",
    title: "Pricing, Billing and Support",
    level: "advanced",
    description: "How AWS charges, cost tools (Calculator, Budgets, Cost Explorer), consolidated billing, tags, support plans and Marketplace.",
    explanation: md(
      "AWS pricing follows three rules: **pay for what you use**, **pay less when you reserve** (RIs, Savings Plans) and **pay less as you use more** (tiered pricing). Prices **vary by Region**.",
      "**Free Tier**: accounts created **after 15 July 2025** choose a **Free** or **Paid plan** and get **USD 100 in credits** (up to USD 100 more for getting-started activities) plus 30+ always-free services. Older accounts keep the **legacy Free Tier** (always-free, 12-months-free, short trials).",
      "**Free services, paid resources**: IAM, VPC, Auto Scaling, CloudFormation and Elastic Beanstalk cost nothing; the resources they create are billed. **Credits** act like dollars on the bill and expire.",
      "**Data transfer**: into AWS free; out to the internet charged per GB; between Regions charged; between AZs charged at a lower rate; within one AZ over private IPs free.",
      "**Cost tools**",
      "- **Pricing Calculator**: estimate *before* building, free, **no account needed**; replaced the TCO Calculator.\n- **Cost Explorer**: charts past cost and usage, forecasts, filters by service, account, Region or tag; home of RI and Savings Plans recommendations.\n- **Budgets**: cost, usage, RI and Savings Plans budgets alerting on **actual or forecasted** spend via email, SNS or chat; **budget actions** can apply an IAM policy or SCP or stop instances.\n- **Billing alarms**: a **CloudWatch alarm on EstimatedCharges** (only in **us-east-1**) after enabling billing alerts; no forecasting.\n- **Cost and Usage Report (CUR)**: the most detailed line items, delivered to S3 via **Data Exports** for Athena or Amazon Quick.\n- **Billing Conductor** (chargeback billing groups) and **Price List API** (prices in code).",
      "**Cost allocation tags** (`team=checkout`) group costs; they must be **activated** in the Billing console before they appear in reports.",
      "**Consolidated billing** (free, Organizations): the **management account** pays one bill with per-account detail; combined usage reaches volume tiers sooner and RI discounts are shared.",
      "**Savings Plans**: a 1- or 3-year hourly spend commitment; **Compute** (EC2, Fargate, Lambda) or **EC2 Instance** (one family, one Region).",
      "**Support plans** (Basic, Business Support+, Enterprise Support, Unified Operations) and **AWS Marketplace** (third-party software billed on your AWS bill) are covered in the Support Plans lesson.",
    ),
    analogy:
      "AWS billing is a utility bill with extra dashboards. Pricing Calculator is the quote before you move in, Cost Explorer the monthly usage chart, Budgets the alarm when you are on track to overspend, tags the room labels, and a support plan the repair contract.",
    examples: [
      {
        title: "A budget with an alert",
        language: "json",
        code: `{
  "BudgetName": "monthly-cap",
  "BudgetType": "COST",
  "TimeUnit": "MONTHLY",
  "BudgetLimit": { "Amount": "500", "Unit": "USD" }
}`,
        explanation: "Create with `aws budgets create-budget --account-id 111122223333 --budget file://budget.json --notifications-with-subscribers file://alerts.json`, where alerts.json notifies at 80% of actual spend and 100% forecast.",
      },
      {
        title: "Tag resources and query cost",
        language: "bash",
        code: `aws ec2 create-tags --resources i-0123456789abcdef0 \\
  --tags Key=team,Value=checkout Key=env,Value=prod

aws ce get-cost-and-usage \\
  --time-period Start=2026-08-01,End=2026-09-01 \\
  --granularity MONTHLY --metrics UnblendedCost \\
  --group-by Type=TAG,Key=team`,
        explanation: "Tags must be activated as cost allocation tags in the billing console before they show up in cost reports.",
      },
      {
        title: "Support plan chooser",
        language: "text",
        code: `Situation                                         Plan (since Dec 2025)
------------------------------------------------  ---------------------
Learning, billing/account questions only          Basic
Need technical support cases for workloads        Business Support+
Business-critical estate, designated TAM          Enterprise Support
Largest estates, deepest operational help         Unified Operations

Closed to new customers: Developer, Business
Retiring by 1 Jan 2027:  Enterprise On-Ramp`,
        explanation: "Older exam questions may still use the old plan names; know both lineups.",
      },
    ],
    howItWorks: md(
      "Each service meters something: compute time, GB stored, requests, data transferred out. Usage adds up into a monthly bill. With Organizations, a **management account** pays for all **member accounts**, and their usage is pooled to reach volume tiers sooner.",
      "Cost Explorer reads the same usage data and filters it by service, account, Region or tag. Budgets compares it to your thresholds and notifies you by email or SNS.",
    ),
    diagram: `  Usage (compute, storage, transfer, requests)
          |
          v
   Monthly bill  <--- discounts: volume tiers, Savings Plans, RIs
          |
   +------+--------------+----------------+
   | Cost Explorer       | Budgets        | Tags
   | (analyse/forecast)  | (alert)        | (allocate by team)
   Pricing Calculator = estimate BEFORE building`,
    whyItExists: md(
      "Pay-as-you-go only helps if you can see, predict and control what you pay. Cost tools turn the bill from an end-of-month surprise into a metric engineers can manage.",
    ),
    whenToUse: md(
      "Estimate with the Pricing Calculator before building, set Budgets from day one, tag every resource, review Cost Explorer often, and pick a support plan that matches how critical your workloads are.",
    ),
    whenNotToUse: md(
      "Do not buy Enterprise support for a hobby project. The Calculator gives estimates, not guarantees. Check license terms and per-hour fees before buying Marketplace software.",
    ),
    commonMistakes: [
      "Forgetting to activate cost allocation tags, then wondering why they are missing from reports.",
      "Ignoring data transfer out and cross-Region replication in cost estimates.",
      "Confusing Budgets (alerts on thresholds) with Cost Explorer (analysis).",
      "Creating a billing alarm without first enabling billing alerts, looking for the billing metric outside us-east-1, or never confirming the SNS email subscription.",
      "Studying the old 12-month Free Tier rules for a new account - accounts created after 15 July 2025 use the credit-based Free and Paid plans.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "State which tool: estimate a new architecture, alert at 80% of spend, analyse last quarter's costs by service." },
      { difficulty: "Medium", prompt: "Define a tagging scheme (team, env, project) and explain how it enables cost reports per team." },
      { difficulty: "Medium", prompt: "Compare a CloudWatch billing alarm with an AWS Budgets alert: where each lives, whether it forecasts, and what each can trigger." },
      { difficulty: "Hard", prompt: "Your monthly bill doubled. Find the cause with Cost Explorer, tags, CloudTrail and Budgets, then stop it happening again." },
      { difficulty: "Hard", prompt: "Design a cost-reporting pipeline: activate cost allocation tags, export CUR 2.0 to S3, query it with Athena and chart it in Amazon Quick." },
    ],
    interviewQuestions: [
      { question: "What does consolidated billing give you?", answer: "One bill for all accounts in an organization, combined usage for volume discounts, and shared commitment discounts, while keeping per-account visibility." },
      { question: "Exam-style: Which tool gives Savings Plans purchase recommendations based on past usage?", answer: "AWS Cost Explorer." },
      { question: "Exam-style: Which report provides the most detailed, line-item billing data delivered to S3?", answer: "AWS Cost and Usage Report (CUR 2.0 through AWS Data Exports)." },
      { question: "What does a new AWS account (after July 2025) get under the Free Tier?", answer: "A choice of Free plan or Paid plan, USD 100 in credits plus up to USD 100 more for completing activities, and 30+ always-free services." },
      { question: "In which Region does the EstimatedCharges billing metric appear?", answer: "US East (N. Virginia), us-east-1." },
      { question: "Exam-style: Which tool estimates the cost of planned AWS resources? (A) Cost Explorer (B) Budgets (C) Pricing Calculator (D) Trusted Advisor", answer: "C." },
      { question: "Exam-style: Which tool sends alerts when costs exceed a threshold?", answer: "AWS Budgets." },
      { question: "Is data transfer into AWS from the internet charged?", answer: "Generally no; data transfer out to the internet is charged." },
    ],
    prerequisites: ["ec2-pricing", "monitoring-and-auditing"],
    relatedTopics: ["well-architected-framework", "migration-and-innovation", "security-services", "block-file-object-storage", "support-and-partner-resources"],
    keywords: ["billing", "free tier", "cost explorer", "budgets", "pricing calculator", "tags", "consolidated billing", "support plan", "tam", "marketplace", "data transfer", "billing conductor", "cur", "cost allocation tags", "tiered pricing", "business support+", "unified operations", "free plan", "credits", "savings plans", "billing alarm", "estimatedcharges", "budget actions", "data exports", "price list api", "activate", "management account"],
  },

  {
    id: "migration-and-innovation",
    title: "Migration and Innovation",
    level: "advanced",
    description: "CAF perspectives, the 7 Rs of migration, data transfer tools, and AWS AI/ML services.",
    explanation: md(
      "**AWS Cloud Adoption Framework (CAF)** plans a move to the cloud through six **perspectives**: three business, three technical.",
      "- **Business** (finance, budget owners): cloud spending speeds business outcomes.\n- **People** (HR): skills, culture, organisational change.\n- **Governance** (CIO, programme managers): runs initiatives, measures benefits, manages risk.\n- **Platform** (CTO, solutions architects): builds the cloud platform.\n- **Security** (CISO): security, resilience, compliance.\n- **Operations** (IT operations): runs services at the agreed reliability.",
      "**The 7 Rs** for moving each application: **Retire** (switch off), **Retain** (leave for now), **Rehost** (lift and shift to EC2), **Relocate** (hypervisor-level move, e.g. VMware), **Repurchase** (replace with SaaS), **Replatform** (lift, tinker and shift, e.g. managed database), **Refactor** (redesign cloud-native).",
      "**Discover, plan and track**: **Application Discovery Service** collects on-premises inventory and dependencies; **Migration Evaluator** builds a data-driven cost business case; **Migration Hub** tracks progress across tools; the **Migration Acceleration Program (MAP)** adds methodology and partner help.",
      "**Moving servers and data**: **Application Migration Service (MGN)** replicates servers for rehosting; **VM Import/Export** turns VMware, Hyper-V or Azure images into AMIs; **DataSync** automates online transfers from on-premises storage; **Transfer Family** handles SFTP/FTPS; the **Snow Family** (Snowball Edge) physically carries data into S3 and runs edge compute. Snowmobile and Snowcone are retired and **Snowball Edge closed to new customers on 7 November 2025**; AWS now points to DataSync or the **Data Transfer Terminal**.",
      "**Database Migration Service (DMS)**: a **replication instance** copies a **source endpoint** to a **target endpoint** while the source **keeps running**. **Homogeneous** migrations (MySQL to MySQL) are simple; **heterogeneous** ones (Oracle to PostgreSQL) first need the **Schema Conversion Tool (SCT)**.",
      "**Licences**: **BYOL** reuses licences you own. Windows or SQL Server licences tied to **physical cores or sockets** need **EC2 Dedicated Hosts**; on RDS, BYOL applies to Oracle. **License Manager** tracks licences across AWS and on-premises.",
      "A **burning platform** is dropping old technology because staying put feels riskier than changing.",
      "**AI/ML services**: **SageMaker AI** (build, train, deploy models); **Bedrock** (foundation models via API); **Lex** (chatbots); **Transcribe** (speech to text); **Polly** (text to speech); **Comprehend** (text analysis); **Textract** (text from documents); **Rekognition** (image and video); **Translate**; **Kendra** (search).",
    ),
    analogy:
      "Migrating is moving house. Retire is donating the broken lamp, retain is leaving the piano for now, rehost is moving the sofa as is, replatform is swapping the fridge for a built-in one, repurchase is renting a washing machine, refactor is redesigning the kitchen, and Snowball is the shipping container.",
    examples: [
      {
        title: "Classifying a portfolio with the 7 Rs",
        language: "text",
        code: `Application              Decision      Why
-----------------------  ------------  -----------------------------------------
Old intranet wiki        Retire        Usage near zero
Mainframe billing        Retain        High risk; revisit in two years
Windows file server      Rehost        Quick win; no code change
VMware cluster           Relocate      Keep tooling, move the whole environment
Self-hosted email        Repurchase    Moves to a SaaS email product
On-prem MySQL app        Replatform    Same app, managed database (RDS)
Monolith order system    Refactor      Needs elasticity; split into services`,
      },
      {
        title: "DataSync task (CLI sketch)",
        language: "bash",
        code: `aws datasync create-task \\
  --source-location-arn arn:aws:datasync:eu-west-1:111122223333:location/loc-source \\
  --destination-location-arn arn:aws:datasync:eu-west-1:111122223333:location/loc-dest \\
  --name nightly-archive
aws datasync start-task-execution --task-arn arn:aws:datasync:eu-west-1:111122223333:task/task-0abc1234`,
        explanation: "The locations (source NFS/SMB share, destination S3 bucket) are created first and need an agent on premises.",
      },
      {
        title: "Which AI service?",
        language: "text",
        code: `Goal                                             Service
-----------------------------------------------  --------------
Train and host my own model                      SageMaker AI
Add generative AI via foundation models          Bedrock
Build a voice or text chatbot                    Lex
Turn call recordings into text                   Transcribe
Pull fields from scanned invoices                Textract
Find sentiment or entities in reviews            Comprehend
Detect objects in photos                         Rekognition`,
      },
    ],
    howItWorks: md(
      "A migration usually runs in phases: discover and assess what you have, plan with the CAF and the 7 Rs, build the landing zone (accounts, network, security), migrate in waves with replication tools, then optimise.",
      "For data, choose between the network (DataSync, VPN or Direct Connect) and physical devices, based on volume and bandwidth. If moving it online would take weeks or months, shipping a device wins.",
      "AI services come in layers: ready-made APIs (Transcribe, Textract), a platform to build your own models (SageMaker AI), and foundation-model access (Bedrock). Pick the highest layer that does the job.",
    ),
    diagram: `  Discover -> Plan (CAF, 7 Rs) -> Build landing zone -> Migrate -> Optimise
                                           |
                       Data: DataSync / network OR Snow device
                       Servers: Application Migration Service
                       Databases: SCT + DMS`,
    whyItExists: md(
      "Moving hundreds of apps without a plan is chaos. Frameworks give business and technical teams shared words, and tools cut downtime and manual errors. AI services let teams add intelligence without hiring a research lab.",
    ),
    whenToUse: md(
      "Use the 7 Rs to sort an application portfolio. Use Snow devices for huge datasets over slow links (existing Snowball Edge customers only; new customers use online options such as DataSync or the Data Transfer Terminal). Use DataSync for recurring online transfers. Try managed AI services before building custom models.",
    ),
    whenNotToUse: md(
      "Do not refactor everything; it is the costliest strategy. Do not ship a device for a small dataset the network can handle. Do not train a custom model when a managed API already does the job.",
    ),
    commonMistakes: [
      "Treating every app as a rehost and getting no cloud benefit.",
      "Mixing up Textract (documents), Transcribe (audio) and Comprehend (text analysis).",
      "Running a heterogeneous database migration (e.g. Oracle to PostgreSQL) with DMS alone and skipping schema conversion with SCT or DMS Schema Conversion.",
      "Assuming the source database must be shut down during DMS migration - it can stay online.",
      "Choosing shared-tenancy EC2 for Windows/SQL Server BYOL licences that are bound to physical cores - use Dedicated Hosts.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List the six CAF perspectives and group them into business and technical capabilities." },
      { difficulty: "Medium", prompt: "Assign a Strategy to five applications of your choice and defend each." },
      { difficulty: "Medium", prompt: "Plan an Oracle-to-Aurora PostgreSQL migration: which tool converts the schema, which moves the data, and how do you keep downtime low?" },
      { difficulty: "Medium", prompt: "Compute how long 200 TB takes over a 1 Gbps link (use the unit converter) and decide whether to ship a device." },
      { difficulty: "Hard", prompt: "Design a Textract plus Comprehend pipeline using S3, Lambda and SQS to process incoming invoices." },
    ],
    interviewQuestions: [
      { question: "Name the 7 Rs.", answer: "Retire, Retain, Rehost, Relocate, Repurchase, Replatform, Refactor." },
      { question: "CAF perspectives?", answer: "Business, People, Governance, Platform, Security, Operations." },
      { question: "When would you use a Snowball Edge?", answer: "To move large datasets or process data at the edge when network transfer is too slow, expensive or unavailable. Note: Snowball Edge closed to new customers in November 2025, so new designs use DataSync or the AWS Data Transfer Terminal." },
      { question: "Exam-style: Which service lets you build generative AI apps using foundation models through an API?", answer: "Amazon Bedrock." },
      { question: "Exam-style: Which service collects on-premises server utilisation and dependency data to plan a migration?", answer: "AWS Application Discovery Service." },
      { question: "Exam-style: Which service migrates a database to AWS while the source stays operational?", answer: "AWS Database Migration Service (DMS)." },
      { question: "Exam-style: Which tool converts an Oracle schema so it can run on PostgreSQL?", answer: "AWS Schema Conversion Tool (or DMS Schema Conversion)." },
      { question: "Exam-style: Which feature imports existing VMware or Hyper-V images as AMIs?", answer: "VM Import/Export." },
    ],
    prerequisites: ["aws-databases", "block-file-object-storage", "vpc-networking"],
    relatedTopics: ["well-architected-framework", "pricing-and-billing", "serverless-and-containers", "security-services", "aws-databases", "ai-ml-services"],
    keywords: ["migration", "caf", "7 rs", "rehost", "replatform", "refactor", "snowball", "datasync", "sagemaker ai", "bedrock", "textract", "transcribe", "application discovery service", "migration hub", "mgn", "transfer family", "migration evaluator", "dms", "schema conversion tool", "sct", "vm import/export", "byol", "license manager", "dedicated hosts", "map", "snow family", "data transfer terminal", "burning platform", "innovation waves"],
  },

  {
    id: "specialised-services",
    title: "Specialised Services: HPC, Quantum, Satellite and Custom Chips",
    level: "advanced",
    description: "High performance computing (ParallelCluster, EFA, placement groups, Batch), Amazon Braket, AWS Ground Station, and AWS-designed chips: Graviton, Inferentia and Trainium.",
    explanation: md(
      "The exam may name these specialised services in a single question: supercomputing, quantum computing, satellites and AWS's own chips. You only need to know what each is for.",
      "**High performance computing (HPC)**: thousands of servers with fast links working on one problem: weather simulations, genomics, financial risk models, large-scale deep learning.",
      "- **AWS ParallelCluster**: open-source tool that builds HPC clusters from a config file via the `pcluster` CLI (uses CloudFormation). A **head node** plus scaling **compute nodes**; the scheduler is **Slurm** or **AWS Batch** (SGE was removed). **CloudShell**, the browser shell in the console, is a handy place to run it.\n- **Elastic Fabric Adapter (EFA)**: EC2 network interface with very low latency between instances, for tightly coupled HPC and ML training.\n- **Cluster placement groups**: instances packed close together in one AZ for lowest latency. Spread placement groups do the opposite, separating instances to reduce correlated failures.\n- **AWS Batch**: managed batch scheduling that provisions EC2, Spot or Fargate for many independent jobs, not one tightly linked simulation.\n- **HPC-optimised instances**: compute-optimised families with enhanced networking, and the **Hpc** family.",
      "**Amazon Braket**: managed **quantum computing** service giving access to **third-party** quantum hardware, simulators and notebooks. You pay per task and per **shot** (one circuit run).",
      "**AWS Ground Station**: managed antennas to **communicate with satellites**. Schedule a **contact**, then downlink to EC2 instances or straight to S3. Uses: weather, earth imaging, broadcasting.",
      "**AWS-designed chips**",
      "- **Graviton**: Arm-based general-purpose processors with better price-performance and lower energy than x86: a Sustainability and Cost Optimization win.\n- **Inferentia**: accelerator for ML **inference** (replaced Elastic Inference).\n- **Trainium**: accelerator for ML **training**.\nExam trap: Inferentia and Trainium are ML accelerators, not GPUs; GPU instances use NVIDIA or AMD chips.",
    ),
    analogy:
      "AWS is a city. Most people use ordinary shops and buses (EC2, S3). This lesson covers the specialist sites: the supercomputer centre with its own fast roads (HPC), the physics lab booked by the hour (Braket), the rented satellite dishes (Ground Station) and the city's engine factory (Graviton, Inferentia, Trainium).",
    examples: [
      {
        title: "Create an HPC cluster with ParallelCluster",
        language: "bash",
        code: `# Install the CLI (or use CloudShell), then:
pcluster configure --config cluster.yaml   # interactive wizard
pcluster create-cluster \\
  --cluster-name cfd-sim \\
  --cluster-configuration cluster.yaml
pcluster describe-cluster --cluster-name cfd-sim

# On the head node, submit work to Slurm:
sbatch run-simulation.sh
# Delete the cluster when finished to stop charges
pcluster delete-cluster --cluster-name cfd-sim`,
        explanation: "ParallelCluster turns the YAML file into a CloudFormation stack with a head node, a Slurm scheduler and auto-scaling compute nodes.",
      },
      {
        title: "Which specialised service?",
        language: "text",
        code: `Need                                        Service
------------------------------------------  ------------------
Build and manage an HPC cluster             ParallelCluster
Low-latency networking between instances    EFA
Put instances physically close together     Cluster placement
Run thousands of independent batch jobs     AWS Batch
Experiment with quantum algorithms          Amazon Braket
Download data from a satellite              Ground Station
Cheaper, efficient general-purpose CPU      Graviton
Low-cost ML inference                       Inferentia
Train large ML models                       Trainium`,
      },
    ],
    howItWorks: md(
      "**HPC on AWS**: ParallelCluster reads your config, creates a CloudFormation stack, launches a head node and registers compute queues with the scheduler. Compute nodes scale out when jobs arrive (often in a cluster placement group with EFA) and back in when the queue empties, so you pay only while jobs run. Shared storage such as FSx for Lustre is often attached.",
      "**Braket**: write a quantum circuit in a managed notebook, choose a simulator or a provider's device, submit a task; results land in S3.",
      "**Ground Station**: onboard your satellite, reserve a contact at an antenna location, and AWS streams the pass data to your EC2 instances or S3.",
      "**Custom chips**: pick them through instance types: Graviton-based families, Inf (Inferentia) and Trn (Trainium). Adopting them means choosing the instance and using a supported framework.",
    ),
    diagram: `  HPC cluster (ParallelCluster)
  +-----------+     Slurm / Batch
  | Head node |---> job queue
  +-----------+         |
        |               v
  +-----------------------------------+
  | Compute nodes (scale min..max)    |
  | cluster placement group + EFA     |
  +-----------------------------------+
        |
   Shared storage (FSx for Lustre/EFS)

  Satellite --radio--> Ground Station --> EC2 / S3
  Quantum circuit --> Braket --> device/simulator --> S3`,
    whyItExists: md(
      "Supercomputers, quantum hardware and satellite antennas are very expensive and slow to build. Renting them on demand lets you run occasional large jobs, try new technology, or use satellite data without a capital investment. AWS-designed chips give better price-performance and lower energy use than off-the-shelf processors for common workloads.",
    ),
    whenToUse: md(
      "- ParallelCluster with EFA and cluster placement groups: tightly coupled simulations.\n- AWS Batch: lots of independent jobs.\n- Braket: learning and prototyping quantum algorithms.\n- Ground Station: when you operate or rent satellite capacity.\n- Graviton: most general-purpose workloads that run on Arm.\n- Inferentia: cost-efficient inference. Trainium: training at scale.",
    ),
    whenNotToUse: md(
      "Do not build an HPC cluster for a simple web app or a job one large instance can handle. Do not expect Braket to speed up production work today; quantum computing is still experimental. Check that your software supports Arm before moving to Graviton, and that your framework supports Inferentia or Trainium; GPU instances may be simpler.",
    ),
    commonMistakes: [
      "Calling Inferentia or Trainium GPUs - they are purpose-built ML accelerators (inference and training respectively).",
      "Mixing up Inferentia (inference) and Trainium (training).",
      "Using a spread placement group when the goal is the lowest latency - that needs a cluster placement group.",
      "Thinking Braket is AWS's own quantum computer - it gives access to third-party quantum hardware plus simulators.",
      "Assuming Ground Station requires you to build antennas - AWS provides and operates them.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Match each to its job: ParallelCluster, EFA, Braket, Ground Station, Graviton, Inferentia, Trainium." },
      { difficulty: "Medium", prompt: "Explain when you would choose AWS Batch over ParallelCluster, with one example workload for each." },
      { difficulty: "Medium", prompt: "Use the AWS Pricing Calculator to compare a Graviton-based instance with a similar x86 instance and note the difference." },
      { difficulty: "Hard", prompt: "Design an HPC environment for a weather simulation: cluster tool, scheduler, networking, placement, storage, and how you keep cost low when idle." },
    ],
    interviewQuestions: [
      { question: "Exam-style: Which service provides access to quantum computers and simulators?", answer: "Amazon Braket." },
      { question: "Exam-style: Which service lets you control satellites and process their data without building ground antennas?", answer: "AWS Ground Station." },
      { question: "Exam-style: Which open-source AWS-supported tool deploys and manages HPC clusters?", answer: "AWS ParallelCluster." },
      { question: "Exam-style: Which EC2 network interface gives low-latency, high-throughput communication for tightly coupled HPC jobs?", answer: "Elastic Fabric Adapter (EFA)." },
      { question: "Exam-style: Which placement group strategy packs instances close together for the lowest network latency?", answer: "Cluster placement group." },
      { question: "Exam-style: Which AWS-designed chip is built for low-cost machine learning inference?", answer: "AWS Inferentia." },
      { question: "Exam-style: Which AWS-designed chip is built for training ML models?", answer: "AWS Trainium." },
      { question: "Exam-style: Which Arm-based AWS processor offers better price-performance for general workloads?", answer: "AWS Graviton." },
    ],
    prerequisites: ["ec2-basics", "auto-scaling-and-load-balancing"],
    relatedTopics: ["ec2-pricing", "ai-ml-services", "serverless-and-containers", "block-file-object-storage", "well-architected-framework"],
    keywords: ["hpc", "high performance computing", "parallelcluster", "pcluster", "slurm", "aws batch", "efa", "elastic fabric adapter", "placement group", "braket", "quantum computing", "ground station", "satellite", "graviton", "arm", "inferentia", "trainium", "cloudshell"],
  },

  {
    id: "well-architected-framework",
    title: "The Well-Architected Framework",
    level: "advanced",
    description: "The six pillars, their design principles, the Well-Architected Tool, and a multi-AZ example.",
    explanation: md(
      "The **AWS Well-Architected Framework** is a set of best practices for reviewing and improving cloud architectures. It has **six pillars**, each with design principles:",
      "- **Operational Excellence**: operations as code, frequent small reversible changes, anticipate failure (game days), learn from failures.\n- **Security**: strong identity foundation, traceability, security at all layers, automate security, protect data in transit and at rest, keep people away from data, prepare for events.\n- **Reliability**: automatic recovery, test recovery procedures, scale horizontally, stop guessing capacity, manage change through automation.\n- **Performance Efficiency**: democratise advanced technologies, go global in minutes, use serverless, experiment more, mechanical sympathy.\n- **Cost Optimization**: cloud financial management, consumption model, measure efficiency, stop spending on undifferentiated heavy lifting, attribute expenditure.\n- **Sustainability**: understand your impact, set goals, maximise utilisation, efficient hardware and software, managed services, reduce downstream impact.",
      "Pillars involve trade-offs; you balance them rather than max out each one. **General design principles**: stop guessing capacity; test at production scale; automate to make experiments cheap; allow evolutionary architectures; drive architectures with data; improve through **game days**.",
      "**Architecture qualities to tell apart** (a favourite exam topic): **high availability** (stays up, no single points of failure, **multiple AZs**); **scalability** (*can* grow); **elasticity** (grows *and shrinks* **automatically**, Auto Scaling); **fault tolerance** (keeps working while a component fails); **disaster recovery** (restored after a major failure).",
      "**Vocabulary**: a **component** is code, configuration and resources; a **workload** is a set of components delivering business value; **milestones** mark key architecture changes; the **technology portfolio** is every workload a business runs.",
      "**The AWS Well-Architected Tool** (console, **free**) guides a self-service review: define a workload, pick **lenses** (core framework, Serverless, SaaS, Foundational Technical Review), answer questions such as OPS 1 \"How do you determine what your priorities are?\". It flags **high and medium risks** and produces a report. The **Architecture Center** offers reference architectures with deployable code.",
    ),
    analogy:
      "Designing a building: safe (security), sturdy in storms (reliability), easy to run (operational excellence), quick to move around in (performance), affordable (cost) and kind to the planet (sustainability). A glass tower performs well but costs more to heat; the pillars make you notice the trade-off.",
    examples: [
      {
        title: "Making a web app multi-AZ (reliability + performance)",
        language: "yaml",
        code: `Resources:
  WebASG:
    Type: AWS::AutoScaling::AutoScalingGroup
    Properties:
      MinSize: "2"
      MaxSize: "6"
      DesiredCapacity: "2"
      HealthCheckType: ELB
      HealthCheckGracePeriod: 120
      VPCZoneIdentifier:
        - !Ref PrivateSubnetA   # AZ a
        - !Ref PrivateSubnetB   # AZ b
      LaunchTemplate:
        LaunchTemplateId: !Ref WebLaunchTemplate
        Version: !GetAtt WebLaunchTemplate.LatestVersionNumber
      TargetGroupARNs:
        - !Ref WebTargetGroup
  Database:
    Type: AWS::RDS::DBInstance
    Properties:
      Engine: postgres
      DBInstanceClass: db.t4g.medium
      AllocatedStorage: "50"
      MultiAZ: true
      StorageEncrypted: true
      MasterUsername: appadmin
      ManageMasterUserPassword: true`,
        explanation: "Instances in two AZs behind a load balancer plus a Multi-AZ encrypted database means losing a data center does not take the app down. Required companion resources (VPC, subnets, launch template) are omitted for brevity.",
      },
      {
        title: "Review checklist by pillar",
        language: "text",
        code: `Pillar                  Quick review question
----------------------  -----------------------------------------------------
Operational Excellence  Is everything deployed from code and observable?
Security                Least privilege, encryption, logging, MFA everywhere?
Reliability             What happens if an AZ fails? Have we tested restore?
Performance Efficiency  Are we using the right instance/storage/DB type?
Cost Optimization       Are resources right-sized and tagged? Commitments used?
Sustainability          Are we maximising utilisation and removing idle resources?`,
      },
    ],
    howItWorks: md(
      "A Well-Architected Review asks questions per pillar about one workload, finds high and medium risk items, and produces an improvement plan. It is an ongoing practice, not a one-time pass/fail audit. The Well-Architected Tool stores the answers, tracks milestones and can generate a report. 'Lenses' extend the framework for specific industries and technologies, such as serverless or SaaS.",
    ),
    diagram: `            +--------- Operational Excellence ---------+
            |  Security | Reliability | Performance    |
            |  Cost Optimization | Sustainability      |
            +------------------------------------------+
   Review -> find risks -> improve -> measure -> repeat`,
    whyItExists: md(
      "Teams keep making the same mistakes: single points of failure, wide permissions, forgotten costs. The framework sums up lessons from many customer reviews so you catch known problems before they become incidents.",
    ),
    whenToUse: md(
      "Review before launch, after major changes, and on a schedule for critical workloads. Use it as a design checklist and as shared language for engineers, managers and auditors.",
    ),
    whenNotToUse: md(
      "It will not make decisions for you or guarantee compliance. Do not apply every best practice to the max on a small prototype; weigh cost and effort against business risk.",
    ),
    commonMistakes: [
      "Forgetting that there are six pillars - Sustainability was added after the original five.",
      "Optimising one pillar (e.g. cost) while silently sacrificing another (reliability).",
      "Confusing the Well-Architected Framework with the Cloud Adoption Framework.",
      "Using 'scalable' and 'elastic' as synonyms - elasticity means scaling out *and back in* automatically.",
      "Confusing fault tolerance (keeps running through a failure) with disaster recovery (restores after one).",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Name all six pillars and give one design principle for each." },
      { difficulty: "Medium", prompt: "Take a simple architecture (single EC2 + RDS) and list risks by pillar." },
      { difficulty: "Medium", prompt: "Show how adding multi-AZ affects reliability, cost and operational complexity." },
      { difficulty: "Medium", prompt: "Create a workload in the Well-Architected Tool, choose the Serverless lens, answer the first operational excellence questions and read the risks it flags." },
      { difficulty: "Hard", prompt: "Choose between two designs (serverless vs EC2 fleet) using all six pillars and justify a recommendation." },
    ],
    interviewQuestions: [
      { question: "What are the six pillars?", answer: "Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization and Sustainability." },
      { question: "What is the Well-Architected Tool?", answer: "A console service that helps you review workloads against the pillars and track improvements." },
      { question: "Exam-style: Which pillar covers using managed services and maximising utilisation to reduce environmental impact?", answer: "Sustainability." },
      { question: "Exam-style: 'Perform operations as code' is a design principle of which pillar?", answer: "Operational Excellence." },
      { question: "Exam-style: 'Democratize advanced technologies' and 'go global in minutes' belong to which pillar?", answer: "Performance Efficiency." },
      { question: "Exam-style: 'Stop spending money on undifferentiated heavy lifting' belongs to which pillar?", answer: "Cost Optimization." },
      { question: "Exam-style: 'Keep people away from data' and 'enable traceability' belong to which pillar?", answer: "Security." },
      { question: "What is a game day?", answer: "A planned exercise that simulates failures or events in production-like conditions to test people, processes and systems." },
    ],
    prerequisites: ["aws-global-infrastructure", "auto-scaling-and-load-balancing", "security-services"],
    relatedTopics: ["pricing-and-billing", "monitoring-and-auditing", "migration-and-innovation", "scalability", "cloud-practitioner-exam", "disaster-recovery"],
    keywords: ["well-architected", "pillars", "reliability", "operational excellence", "sustainability", "performance efficiency", "cost optimization", "multi-az", "design principles", "well-architected tool", "lens", "high availability", "elasticity", "fault tolerance", "game day", "architecture center", "mechanical sympathy"],
  },

  {
    id: "support-and-partner-resources",
    title: "Support Plans and Partner Resources",
    level: "advanced",
    description: "Current support plans (Dec 2025 lineup), Trusted Advisor, Support Center, re:Post, Knowledge Center, Partner Network, Marketplace, Professional Services, Solutions Architects, AMS and Activate.",
    explanation: md(
      "**Support plans (restructured December 2025)**. Every plan includes 24/7 customer service, documentation, re:Post, the **AWS Health Dashboard** (free for everyone) and core Trusted Advisor checks.",
      "- **Basic**: free. Account and billing questions, **service quota increase requests** and billing cases. No technical support cases.\n- **Business Support+**: entry paid plan. Adds **technical support cases**, the **full set of Trusted Advisor checks** and the **Support API**.\n- **Enterprise Support**: business-critical workloads, with a **designated Technical Account Manager (TAM)**.\n- **Unified Operations**: the top tier, also with a designated TAM.",
      "**The older lineup you will still see**: **Developer** (business-hours email), **Business** (24/7 phone, chat, email), **Enterprise On-Ramp** (a *pool* of TAMs), **Enterprise** (a *designated* TAM). **Developer and Business closed to new subscriptions on 2 December 2025**; Enterprise On-Ramp retires by 1 January 2027. Recognise the old names; recommend current plans for anything new.",
      "**How paid support works**: open cases in Support Center with your account ID and resource ARNs. Each case has a **severity** from general guidance to business-critical system down; higher plans get faster targets. Changing plan is **no longer root-only**. A **TAM** is your named AWS contact for proactive reviews and incident help.",
      "**AWS Trusted Advisor** checks your account in six categories: **cost optimization, performance, security, fault tolerance, service limits and operational excellence** (idle load balancers, root MFA, RDS backups off, quotas near limit). Basic gets **service-limit and core security checks** only; **the full set needs a paid plan**.",
      "**Where to get help**: **Support Center** (cases); **re:Post** (community Q&A); **Knowledge Center** (common answers); **Prescriptive Guidance** (migration patterns); documentation, whitepapers and **Skill Builder**. Report abuse *from* AWS resources to **AWS Trust & Safety** via the abuse form, not a support case.",
      "**Partners and professional help**: the **AWS Partner Network (APN)** has **ISVs** (software) and **systems integrators** (build solutions) in **Select, Advanced and Premier** tiers with **competencies**. **Marketplace** sells third-party software on your AWS bill. **Professional Services** are AWS consultants; **Solutions Architects** give free guidance; **AWS IQ** (freelancers) was discontinued in May 2026. **AWS Managed Services (AMS)** operates your infrastructure; **Activate** gives startups credits.",
    ),
    analogy:
      "Support plans are roadside-assistance memberships. Basic is the free billing hotline, Business Support+ gets a mechanic on the phone, Enterprise Support or Unified Operations give you a named mechanic who knows your fleet. Partners are the garages, Marketplace the accessory shop, Professional Services the consultant who visits.",
    examples: [
      {
        title: "Which plan fits? (current lineup)",
        language: "text",
        code: `Situation                                   Plan
------------------------------------------  ------------------
Learning; billing or quota questions only   Basic
Need technical cases, full Trusted Advisor  Business Support+
Business-critical, want a designated TAM    Enterprise Support
Largest estates, deepest operational help   Unified Operations

Old names: Developer, Business (closed to new
customers Dec 2025), Enterprise On-Ramp
(retiring by 1 Jan 2027), Enterprise.`,
        explanation: "Match the plan to how critical the workload is: higher stakes need faster response and more proactive help.",
      },
      {
        title: "Open a support case from the CLI",
        language: "bash",
        code: `# The Support API needs a paid support plan
aws support create-case \\
  --subject "Production RDS failover question" \\
  --service-code amazon-rds --severity-code high \\
  --communication-body "Describe what happened and when." \\
  --language en`,
        explanation: "The Support API (and the full Trusted Advisor check set) requires a paid plan; on Basic this call is rejected.",
      },
    ],
    howItWorks: md(
      "Support plans differ in **who answers** (support engineers vs a designated TAM), **how fast** (response targets by case severity), **what is included** (technical cases, full Trusted Advisor checks, the Support API, proactive reviews) and **price** (a monthly minimum or a share of your AWS usage). You can upgrade when you need help and downgrade later, but the period's minimum charge is not refunded.",
      "Partners join the APN by meeting requirements such as training and proven customer success. Marketplace sellers publish listings; buyers subscribe, and AWS bills the charges with regular AWS usage.",
    ),
    diagram: `  Self-service (free)
    re:Post, Knowledge Center, docs, Skill Builder,
    Prescriptive Guidance, Health Dashboard
  Support plans (paid help)
    Basic < Business Support+ < Enterprise Support (TAM)
          < Unified Operations (TAM)
  Experts
    Partners (ISV, SI), Professional Services,
    Solutions Architects, AMS, Marketplace`,
    whyItExists: md(
      "Some customers want only documentation; others need engineers on call or a partner to design a whole migration. Tiers let each pay for the help that matches their risk.",
    ),
    whenToUse: md(
      "Choose a support plan by how critical production is. Try re:Post and Knowledge Center first for common questions. Use Partners or Professional Services for large projects, Marketplace to buy ready-made software or expert services, AMS when you want AWS to run your environment, and Activate if you are a startup.",
    ),
    whenNotToUse: md(
      "Do not run business-critical production on Basic and expect engineer help; Basic has no technical cases. Do not sign new customers up for Developer, Business or Enterprise On-Ramp; they are closed or retiring. Trust & Safety is not for account or billing problems; use Support or Customer Service.",
    ),
    commonMistakes: [
      "Believing Basic includes technical support cases (it covers billing, account and service quota requests).",
      "Confusing a TAM (Enterprise Support or Unified Operations) with an AWS Solutions Architect (free pre-sales guidance).",
      "Still quoting the five-plan lineup (Basic, Developer, Business, Enterprise On-Ramp, Enterprise) as current - since December 2025 it is Basic, Business Support+, Enterprise Support and Unified Operations.",
      "Expecting every Trusted Advisor check on Basic - only service limits and core security checks are included.",
      "Reporting abuse through a support case instead of the Trust & Safety team.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Order the four current support plans from least to most support and name one feature that appears at each step. Then map each old plan name to where it stands today." },
      { difficulty: "Easy", prompt: "Name the six Trusted Advisor categories and one example check for each." },
      { difficulty: "Medium", prompt: "A startup runs a production app and has one engineer on call. Recommend a plan and justify it." },
      { difficulty: "Medium", prompt: "List four benefits of buying software through AWS Marketplace." },
      { difficulty: "Hard", prompt: "A company is migrating hundreds of servers. Describe which partner and AWS resources you would use at each phase." },
    ],
    interviewQuestions: [
      { question: "Exam-style: Which support plan first provides a designated Technical Account Manager?", answer: "Enterprise Support (Unified Operations also has one). In the older lineup, Enterprise had a designated TAM and Enterprise On-Ramp a pool of TAMs." },
      { question: "What are the current AWS Support plans?", answer: "Basic, Business Support+, Enterprise Support and Unified Operations (since December 2025)." },
      { question: "Exam-style: A Basic plan customer wants a service quota increase. Do they need to upgrade?", answer: "No. Basic covers account and billing questions and service quota increase requests." },
      { question: "Exam-style: Which Trusted Advisor checks are available without a paid plan?", answer: "The service-limit checks and the core security checks; the full set requires a paid plan." },
      { question: "Exam-style: Is changing the support plan a root-user-only task?", answer: "No. The root user or an IAM user with the right Support Plans permissions can change it." },
      { question: "Exam-style: Which service shows events affecting your AWS resources, free for every account?", answer: "The AWS Health Dashboard." },
      { question: "What are the AWS Partner Network tiers?", answer: "Select, Advanced and Premier." },
      { question: "Exam-style: Which offering operates a customer's AWS infrastructure for them?", answer: "AWS Managed Services (AMS)." },
    ],
    prerequisites: ["pricing-and-billing"],
    relatedTopics: ["pricing-and-billing", "governance-and-management", "migration-and-innovation", "cloud-practitioner-exam"],
    keywords: ["support plans", "business support+", "unified operations", "developer support", "business support", "enterprise on-ramp", "enterprise support", "tam", "trusted advisor", "health dashboard", "support api", "case severity", "documentation", "support center", "re:post", "knowledge center", "prescriptive guidance", "trust and safety", "apn", "isv", "marketplace", "professional services", "solutions architect", "aws iq", "ams", "activate"],
  },

  {
    id: "cloud-practitioner-exam",
    title: "AWS Cloud Practitioner Exam (CLF-C02)",
    level: "advanced",
    description: "Exam format and domains, a study plan, question strategies, a task-statement map, look-alike names, and a 27-question practice set.",
    explanation: md(
      "The **AWS Certified Cloud Practitioner** exam (**CLF-C02**) checks foundational cloud knowledge and needs no prior AWS experience.",
      "**Format**: 65 questions in 90 minutes; **50 scored, 15 unscored** and indistinguishable, so answer every question. **Multiple choice** (one of four) and **multiple response** (two or more of five or more). **No penalty for guessing**.",
      "**Scoring**: pass/fail on a **scaled score from 100 to 1,000**; **passing is 700**. Scoring is **compensatory**: overall, not per domain.",
      "**Version and audience**: **CLF-C02 replaced CLF-C01 on 19 September 2023** and added the Cloud Adoption Framework. Target: up to **6 months of AWS exposure**. **Out of scope**: coding, architecture design, troubleshooting, load testing.",
      "**Domains and weights**: **Cloud Concepts** 24%, **Security and Compliance** 30%, **Cloud Technology and Services** 34%, **Billing, Pricing, and Support** 12%.",
      "**Task-statement map**: 1.1 cloud benefits (what-is-cloud-computing); 1.2 design principles (well-architected-framework); 1.3 migration and CAF (migration-and-innovation); 1.4 economics (ec2-pricing, pricing-and-billing); 2.1 shared-responsibility-model; 2.2 security concepts (security-services, monitoring-and-auditing, governance-and-management); 2.3 iam-basics; 2.4 security components (security-services, network-security); 3.1 deploying (interacting-with-aws, developer-and-end-user-tools); 3.2 aws-global-infrastructure; 3.3 compute (ec2-basics, auto-scaling-and-load-balancing, serverless-and-containers); 3.4 aws-databases; 3.5 networking (vpc-networking, network-security, dns-and-cdn); 3.6 block-file-object-storage; 3.7 ai-ml-services, analytics-services; 3.8 application-integration, messaging-sqs-sns; 4.1 pricing models (ec2-pricing); 4.2 pricing-and-billing; 4.3 support-and-partner-resources.",
      "**Logistics**: delivered by **Pearson VUE** at a test center or **online with a remote proctor**. The certification is **valid for three years**; **AI Practitioner** is the other foundational exam and **Solutions Architect - Associate** the usual next step.",
      "**Initialisms**: IAM, S3, EC2, EBS, EFS, ECS, EKS, ELB, ASG, RDS, VPC, SNS, SQS, SSM, CFN, WAF, ACM, RAM, TAM, RI, PoLP.",
      "**Look-alike names**: **Config** (resource compliance) vs **AppConfig** (feature flags); **Direct Connect** (private link) vs **Amazon Connect** (contact center); **Artifact** (compliance reports) vs **CodeArtifact** (packages); **Inspector** (your workloads) vs **Trusted Advisor** (account checks).",
      "**Outdated material**: older courses teach the Developer/Business support plans, the 12-month-only Free Tier, five pillars and retired services (CodeCommit, Cloud9, Snowmobile). Recognise the old names.",
      "**Study plan**: cloud concepts and IAM first, then compute, storage, databases and networking, then security, pricing, support and Well-Architected, then hands-on labs and timed practice sets. Aim for around 85% in practice before booking.",
    ),
    analogy:
      "Preparing for the exam is like learning a city before a visit. You do not need every alley name. You need the map (domains), the main landmarks (core services), the transport rules (pricing and support), and a feel for the place from walking around (hands-on labs).",
    examples: [
      {
        title: "Study path by exam weight (with course timestamps)",
        language: "text",
        code: `For people revisiting AWS. New to AWS? Study everything, in order.
Timestamps: Andrew Brown's CLF-C02 course (freeCodeCamp, 2026).

SECURITY AND COMPLIANCE - 30%
  4:01:33-4:20:29   Shared Responsibility   -> shared-responsibility-model
  8:01:00-8:46:02   IAM, least privilege,   -> iam-basics
                    root user, MFA
  12:43:03-13:31:24 Encryption, KMS vs      -> security-services
                    CloudHSM, Shield, WAF,
                    GuardDuty, Inspector
  13:31:24-13:41:55 Look-alike services     -> exam traps in this lesson

BILLING, PRICING AND SUPPORT - 12%
  7:42:00-8:01:00   EC2 pricing models      -> ec2-pricing
  11:47:58-12:43:03 Billing, Support plans, -> pricing-and-billing,
                    Cost Explorer, Budgets,    support-and-partner-
                    Trusted Advisor            resources (new plans!)

CLOUD TECHNOLOGY AND SERVICES - 34%
  8:46:02-9:03:02   SQS, SNS, EventBridge   -> messaging-sqs-sns,
                                               application-integration
  5:12:18-5:52:46   Storage (S3 classes)    -> block-file-object-storage
  5:52:46-6:28:32   RDS/DynamoDB/Redshift   -> aws-databases
  6:50:21-7:42:00   EC2 basics              -> ec2-basics,
                                               auto-scaling-and-load-
                                               balancing
  9:03:02-9:13:54   ECS, EKS, Fargate       -> serverless-and-containers

CLOUD CONCEPTS - 24%
  1:23:23-1:26:55   Advantages of cloud     -> what-is-cloud-computing
                    (AWS lists SIX)
  2:12:13-2:35:33   HA, fault tolerance,    -> what-is-cloud-computing,
                    elasticity, RTO/RPO        disaster-recovery
  11:12:40-11:34:23 Well-Architected        -> well-architected-framework

SKIM, DON'T SKIP
  1:26:55-2:12:13   Global infrastructure   -> aws-global-infrastructure
                    (Regions, AZs, edge, Local Zones, Wavelength
                     are common exam questions)
  10:31:09-11:12:40 AI/ML and big data      -> ai-ml-services,
                    (recognise the names)      analytics-services
OK TO SKIP IF SHORT ON TIME
  0:44:25-1:14:09   Account setup demo
  Any "follow along" console or CLI demo`,
        explanation:
          "Spend time by weight: Security and Technology are almost two thirds of the exam. The video predates some changes, so trust these lessons where they differ (support plans, KMS FIPS 140-3 Level 3). Finish with timed mock tests.",
      },
      {
        title: "Service-to-need cheat grid",
        language: "text",
        code: `Need                              Think
--------------------------------  ----------------------------------
Virtual server                    EC2
Run code on events                Lambda
Object storage                    S3
Managed relational DB             RDS / Aurora
NoSQL at scale                    DynamoDB
DNS                               Route 53
CDN                               CloudFront
Audit API calls                   CloudTrail
Metrics and alarms                CloudWatch
Compliance reports                Artifact
Estimate cost                     Pricing Calculator
Alert on cost                     Budgets
Move big data physically          Snow Family (legacy)`,
      },
      {
        title: "Tick off each service hands-on (free-tier friendly)",
        language: "bash",
        code: `aws s3 mb s3://my-practice-bucket-12345
aws iam list-users --max-items 3
aws cloudwatch list-metrics --namespace AWS/EC2 --max-items 3
aws ec2 describe-regions --output table
aws cloudtrail lookup-events --max-results 3
# Delete everything you created when finished.`,
        explanation: "Small hands-on repetitions make names and concepts stick far better than reading alone.",
      },
    ],
    howItWorks: md(
      "**Question strategies**",
      "- Read the last sentence first to see what is asked, then the scenario.\n- Look for keywords: 'lowest cost', 'least operational overhead', 'highly available', 'compliance report', 'decouple'.\n- Rule out clearly wrong options; often two of four are easy to drop.\n- Multiple-response questions say how many answers to pick.\n- Leave nothing blank. Flag hard questions and come back.\n- For 'who is responsible' questions, recall the shared-responsibility split.",
      "Use the 27-question practice set below (in the interview questions) as a timed quiz: answer each before opening it.",
    ),
    diagram: `  Domains by weight
  Cloud Technology & Services  34% ################
  Security & Compliance        30% ##############
  Cloud Concepts               24% ###########
  Billing, Pricing, Support    12% #####
  Format: 65 questions (50 scored) | 90 minutes | pass 700 of 1000`,
    whyItExists: md(
      "A certification gives you a structured path through a huge catalogue of services, and shows employers you know the common vocabulary. The exam samples only the basics, so it also works as a map for deeper study.",
    ),
    whenToUse: md(
      "Take it as a first AWS credential, to move into cloud-adjacent roles (sales, project management, support), or as a base before associate-level certifications.",
    ),
    whenNotToUse: md(
      "If you already use AWS hands-on every day, an associate-level exam may suit you better. Do not memorise question dumps; they break exam rules and teach the wrong things.",
    ),
    commonMistakes: [
      "Memorising service names without knowing what problem each solves.",
      "Over-reading: choosing exotic answers when the simple service fits.",
      "Studying from outdated material that predates the Sustainability pillar or current support plans.",
      "Thinking the pass mark is '70%' - it is a scaled score of 700 out of 1,000.",
      "Leaving hard questions blank - there is no penalty for guessing, and a hard question may be unscored anyway.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write the four domains and their weights from memory." },
      { difficulty: "Medium", prompt: "Make flashcards: service name on one side, the problem it solves on the other, for the top 30 services." },
      { difficulty: "Medium", prompt: "Build a personal study plan with dates, hands-on labs, and two timed practice sets." },
      { difficulty: "Hard", prompt: "Write five original exam-style questions (with distractors and explanations) for the Security domain." },
    ],
    interviewQuestions: [
      { question: "How many questions, how long, and what is the pass mark for CLF-C02?", answer: "65 questions in 90 minutes (50 scored, 15 unscored); scaled score 100-1,000 with 700 required to pass; no guessing penalty." },
      { question: "Which domain has the highest weight?", answer: "Cloud Technology and Services at 34%." },
      { question: "Practice 1: Which Region factor is considered first when data must stay in a country by law?", answer: "Compliance." },

      { question: "Practice 26: A company wants a private, dedicated network link to AWS. Direct Connect or Amazon Connect?", answer: "AWS Direct Connect. Amazon Connect is a contact-center service." },
      { question: "Practice 27: Which service deploys feature flags and application settings safely: AWS Config or AWS AppConfig?", answer: "AWS AppConfig. AWS Config tracks resource configurations and compliance." },
      { question: "Is there a penalty for wrong answers on CLF-C02?", answer: "No. Unanswered questions are marked wrong, so always pick an answer." },
      { question: "How long is the Cloud Practitioner certification valid, and who delivers the exam?", answer: "Three years; the exam is delivered by Pearson VUE at a test center or online with a proctor." },
      { question: "Can you tell which 15 questions are unscored?", answer: "No. They are not identified, so treat every question as if it counts." },
    ],
    prerequisites: ["well-architected-framework", "pricing-and-billing"],
    relatedTopics: ["what-is-cloud-computing", "shared-responsibility-model", "iam-basics", "security-services", "migration-and-innovation", "support-and-partner-resources", "ai-ml-services"],
    keywords: ["clf-c02", "cloud practitioner", "certification", "exam", "study plan", "practice questions", "domains", "pearson vue", "scaled score", "unscored questions", "ai practitioner", "recertification", "initialisms"],
  },
];
