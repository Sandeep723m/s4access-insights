export const topics = [
  {
    label:'Economics', title:'SAP Access Management Economics', slug:'sap-access-management-economics',
    posts:['sap-access-management-cost-drivers','total-cost-of-sap-access-management','sap-access-management-automation','autumn-2025-outlook'],
    summary:'Understand what drives costs and where time goes.',
    intro:'A licence invoice tells you what you spend on software. It says little about the time people spend chasing approvals, correcting requests and collecting audit evidence.',
    detail:'Explore how to measure that work, find the causes of repeat requests and decide where automation will pay off.',
    service:'SAP Access Management Review', path:'sap-access-management-review', question:'What drives your SAP Access Management costs?',
    faq:[
      ['What does SAP Access Management cost?','The total includes software, internal and external support, role maintenance, reviews and the time business users spend requesting and approving access.'],
      ['What are the main cost drivers?','Request volume, manual handoffs and repeated corrections all add work. Compare the time spent on routine requests with the time spent resolving exceptions.'],
      ['Does automation reduce costs?','Automation can save time on predictable requests. First check why exceptions occur so the same errors do not keep returning.'],
      ['Where should we start?','Follow a sample of requests from submission to fulfilment. Record handling time, waiting time and how often someone sends a request back.']
    ]
  },
  {
    label:'AI',title:'SAP Access Management in the Age of AI',slug:'sap-access-management-ai',
    posts:['ai-in-sap-access-management'],
    summary:'Where AI can help and where people need to decide.',
    intro:'AI can help a reviewer interpret a role description or summarise a complex request. The reviewer still needs a clear business reason for granting access and a way to check the recommendation.',
    service:'SAP Access Management Automation',path:'sap-access-management-automation',question:'Where could automation help your team?',
    faq:[
      ['How can AI help access reviewers?','It can summarise permissions in plain language and flag missing context for a reviewer to investigate.'],
      ['Who should approve access?','Keep responsibility with a named business owner who can verify the need and check the risks.'],
      ['How can we evaluate a pilot?','Compare recommendations with reviewed examples, track missed risks and measure how often reviewers correct the output.']
    ]
  },
  {
    label:'Expertise & Capability',title:'SAP Access Management Expertise & Capability',slug:'sap-access-management-expertise',
    posts:['sap-access-management-specialist-shortage','hardest-part-of-sap-security-isnt-the-technology','sap-access-management-consultant-guide','your-partner-for-efficient-sap-access','sap-certification-2025'],
    summary:'Build the skills and capacity to manage access.',
    intro:'SAP access work brings technical teams, business owners and auditors together. Explore the skills they need, how to choose a specialist and when outside support can fill a gap.',
    service:'Outsourced Access Management',path:'outsourced-access-management',question:'Does your team need more SAP access expertise?',
    faq:[
      ['Which skills should a specialist have?','Look for experience with SAP authorisations, business processes, risk analysis and explaining access decisions to users.'],
      ['How can teams retain knowledge?','Document role decisions and exceptions, pair colleagues on difficult cases and assign a backup for each critical task.'],
      ['When is external support useful?','Consider it when recurring work leaves little time for improvements or a migration calls for skills your team rarely needs.']
    ]
  },
  {
    label:'Access Governance & SoD',title:'Access Governance & SoD',slug:'access-governance-sod',
    posts:['sap-user-access-lifecycle','turning-frustration-into-value','sap-access-management-ciso-2026','sap-access-governance-sod-risk','sod-management-concepts','when-access-becomes-a-risk-how-firefighter-ids-help-you-stay-compliant','typical-challenges-in-approving-sap-access-requests','why-feedback-from-it-auditors-matters'],
    summary:'Manage conflicts, approvals and access risk.',
    intro:'Who approves access, who checks for conflicts and what happens when someone changes jobs? Explore segregation of duties, emergency access and the evidence behind an access decision.',
    service:'Access Risk SoD Management',path:'access-risk-sod-management',question:'How do you handle conflicting permissions?',
    faq:[
      ['What is segregation of duties (SoD)?','SoD separates conflicting tasks, such as creating a vendor and approving a payment to that vendor.'],
      ['When should access be reviewed?','Check permissions when responsibilities change and at intervals agreed with the business owner.'],
      ['What if a conflict is unavoidable?','Document the reason, assign an independent control owner and set a date to review the exception.']
    ]
  },
  {
    label:'Roles & Authorisations',title:'Roles & Authorisations',slug:'roles-authorisations',
    posts:['building-display-roles-the-smart-way-in-sap-s4hana','best-practices-and-pitfalls','native-hana-database-authorizations','ricefw-security-guidelines-building-security-into-custom-developments-part-i','ricefw-security-guidelines-building-security-into-custom-developments-part-ii'],
    summary:'Design and maintain roles for everyday work.',
    intro:'A useful SAP role starts with the tasks a person needs to perform. Learn how to translate those tasks into permissions, test display access and account for custom developments.',
    service:'SoD / Role redesign',path:'sod-role-redesign',question:'Do your SAP roles still fit the work?',
    faq:[
      ['What is the difference between a role and an authorisation?','An authorisation specifies permitted activities and values. A role groups permissions for a set of tasks.'],
      ['How do we test a display role?','Verify that users can view the required data and that attempts to change or export restricted information fail.'],
      ['When should roles be redesigned?','Review the design when job changes, a migration or repeated exceptions make it difficult to explain what a role grants.']
    ]
  }
]
