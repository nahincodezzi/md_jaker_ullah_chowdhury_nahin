// Auto-generated initial seed dataset extracted verbatim from the static portfolio repo.
// Used by supabase/seed.ts and test fixtures (never imported by public client/server routes).

export const SEED_PROJECTS = [
  {
    "slug": "skyvat-api-automation",
    "code": "AUTO-01",
    "category_key": "auto",
    "title": "SkyVAT API Automation",
    "subtitle": "Python · Pytest · Requests · pytest-html",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "AUTOMATION PROJECT",
    "badge_variant": "pass",
    "secondary_badge_text": "REST API",
    "secondary_badge_variant": "cyan",
    "is_featured": true,
    "bullets_json": [
      "Built a Pytest suite for the SkyVAT REST API (169 endpoints across 46 modules) to replace manual Postman checks.",
      "Single login per run, shared request client, settings from a <code>.env</code> file, and standalone HTML test report.",
      "Covers login and token handling (401 on missing/invalid token), response fields, pagination, GET endpoints, and Swagger-to-CSV coverage planning."
    ],
    "cta_label": "View Test Scope",
    "external_url": "https://github.com/nahincodezzi/api_automation",
    "external_label": "GitHub Repo →",
    "terminal_title": "skyvat_api_automation",
    "terminal_badge": "169 ENDPOINTS",
    "terminal_command": "$ pytest --html=report.html --self-contained-html",
    "terminal_rows_json": [
      {
        "key": "scope",
        "value": "169 endpoints · 46 ERP modules"
      },
      {
        "key": "auth",
        "value": "Single-session token · 401 negative checks"
      },
      {
        "key": "client",
        "value": "Shared requests client + .env configuration"
      },
      {
        "key": "mapper",
        "value": "Swagger-to-CSV endpoint coverage generator"
      },
      {
        "key": "report",
        "value": "Self-contained pytest-html execution report"
      }
    ],
    "modal_overview": "A Pytest automation suite for the SkyVAT REST API (169 endpoints across 46 modules) built to replace manual Postman checks. Uses a single login per run, a shared request client, settings from a .env file, and an HTML test report.",
    "modal_testing_json": [
      "API Automation",
      "Token & 401 Auth Handling",
      "Response Schema & Fields",
      "Pagination & GET Endpoints"
    ],
    "modal_tools_json": [
      "Python",
      "Pytest",
      "Requests",
      "pytest-html",
      "Swagger (OpenAPI)"
    ],
    "modal_points_json": [
      "169 REST API endpoints automated across 46 modules",
      "Single login per run with shared request client and .env settings",
      "Covers login and token handling (401 on missing/invalid token), response fields, pagination, and GET endpoints",
      "Swagger-to-CSV conversion scripts to plan coverage by module"
    ],
    "position": 0,
    "is_visible": true
  },
  {
    "slug": "codezzi-hiring-desk-e2e-automation",
    "code": "AUTO-02",
    "category_key": "auto",
    "title": "Codezzi Hiring Desk E2E Automation",
    "subtitle": "Selenium 4 · Python · Pytest · Page Object Model",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "AUTOMATION PROJECT",
    "badge_variant": "pass",
    "secondary_badge_text": "Selenium 4 · POM",
    "secondary_badge_variant": "cyan",
    "is_featured": true,
    "bullets_json": [
      "Automated the full recruitment lifecycle (93 tests across 13 admin pages) using Selenium 4 and Page Object Model.",
      "Built a dynamic ATS-tailored CV generator (PDF/DOCX via ReportLab) to validate parser extraction rules.",
      "Tracked 9 production defects with strict xfail markers and verified automated notification emails in SMTP logs."
    ],
    "cta_label": "View Test Scope",
    "external_url": null,
    "external_label": null,
    "terminal_title": "hiring_desk_e2e",
    "terminal_badge": "93 TESTS PASS",
    "terminal_command": "$ pytest -m \"e2e\" -v --html=reports/report.html",
    "terminal_rows_json": [
      {
        "key": "scope",
        "value": "93 automated tests · 13 admin pages"
      },
      {
        "key": "pattern",
        "value": "Page Object Model (POM) architecture"
      },
      {
        "key": "cv-gen",
        "value": "ReportLab PDF/DOCX ATS parser validator"
      },
      {
        "key": "defects",
        "value": "9 production bugs tracked via strict xfail"
      },
      {
        "key": "smtp",
        "value": "Automated stage notification email logs"
      }
    ],
    "modal_overview": "Full end-to-end Selenium 4 + Pytest automated testing suite for Codezzi Hiring Desk (ATS) using the Page Object Model. Automates 93 tests across 13 admin pages, generates dynamic ATS-friendly CVs via ReportLab, tracks 9 production defects with strict xfail markers, and verifies SMTP notification logs.",
    "modal_testing_json": [
      "End-to-End Automation",
      "Page Object Model (POM)",
      "ATS CV Parser Validation",
      "Pipeline Stage Gating",
      "SMTP Email Verification"
    ],
    "modal_tools_json": [
      "Selenium 4",
      "Python",
      "Pytest",
      "ReportLab",
      "pytest-html"
    ],
    "modal_points_json": [
      "93 automated tests across 13 admin pages using Selenium 4 and Page Object Model",
      "Dynamic ATS-tailored CV generator (PDF/DOCX via ReportLab) validating parser extraction rules",
      "Tracked 9 production defects with strict xfail markers and verified automated emails in SMTP logs"
    ],
    "position": 1,
    "is_visible": true
  },
  {
    "slug": "research-grant-portal-e2e-and-security-automation",
    "code": "AUTO-03",
    "category_key": "auto",
    "title": "Research Grant Portal E2E & Security Automation",
    "subtitle": "Playwright · Python · Pytest · Page Object Model",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "AUTOMATION PROJECT",
    "badge_variant": "pass",
    "secondary_badge_text": "Playwright · Security",
    "secondary_badge_variant": "cyan",
    "is_featured": true,
    "bullets_json": [
      "Automated multi-role workflows: auth and session, drafts, application submission, multi-stage review, and admin settings.",
      "Added RBAC/IDOR security tests, responsive viewport checks, and smoke suites.",
      "Documented and reported discovered defects split clearly by frontend and backend ownership."
    ],
    "cta_label": "View Test Scope",
    "external_url": null,
    "external_label": null,
    "terminal_title": "grant_portal_playwright",
    "terminal_badge": "MULTI-ROLE + RBAC",
    "terminal_command": "$ pytest tests/grant_portal/ -m \"e2e or security\"",
    "terminal_rows_json": [
      {
        "key": "engine",
        "value": "Playwright + Python + Pytest (POM)"
      },
      {
        "key": "flows",
        "value": "Auth, drafts, submission & multi-stage review"
      },
      {
        "key": "security",
        "value": "RBAC & IDOR cross-user access checks"
      },
      {
        "key": "suites",
        "value": "Smoke & responsive layout verification"
      },
      {
        "key": "triage",
        "value": "Defects split cleanly by frontend & backend"
      }
    ],
    "modal_overview": "Playwright + Python E2E and security automation suite for the Prime Bank Foundation Research Grant Portal. Covers multi-role applicant, reviewer, and admin workflows alongside RBAC/IDOR security gates and responsive verification.",
    "modal_testing_json": [
      "Multi-Role E2E Flows",
      "RBAC & IDOR Security",
      "Responsive Checks",
      "Smoke Regression"
    ],
    "modal_tools_json": [
      "Playwright",
      "Python",
      "Pytest",
      "Page Object Model"
    ],
    "modal_points_json": [
      "Automated multi-role workflows: auth and session, drafts, application submission, multi-stage review, and admin settings",
      "Added RBAC/IDOR security tests to verify role boundaries and object ownership",
      "Implemented responsive checks and smoke suites; reported defects split by frontend and backend"
    ],
    "position": 2,
    "is_visible": true
  },
  {
    "slug": "skychat-upaychat-api-automation",
    "code": "AUTO-04",
    "category_key": "auto",
    "title": "SkyChat / UpayChat API Automation",
    "subtitle": "Python · Pytest · Requests · pytest-html",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "AUTOMATION PROJECT",
    "badge_variant": "pass",
    "secondary_badge_text": "Insomnia · REST API",
    "secondary_badge_variant": "cyan",
    "is_featured": true,
    "bullets_json": [
      "Built a modular API framework from the Insomnia spec covering 79 endpoints across 9 modules (52 tests, 100% pass rate).",
      "Validates auth, admin, agent, chat, chat tag, shift, quick response, service type, and dashboard APIs.",
      "Generates clean, shareable HTML execution reports via <code>pytest-html</code>."
    ],
    "cta_label": "View Test Scope",
    "external_url": null,
    "external_label": null,
    "terminal_title": "skychat_upaychat_api",
    "terminal_badge": "52/52 PASS (100%)",
    "terminal_command": "$ pytest tests/skychat_api/ --html=skychat_report.html",
    "terminal_rows_json": [
      {
        "key": "spec",
        "value": "Insomnia spec · 79 endpoints · 9 modules"
      },
      {
        "key": "modules",
        "value": "Auth, admin, agent, chat, tags & shifts"
      },
      {
        "key": "extras",
        "value": "Quick response, service type & dashboard APIs"
      },
      {
        "key": "result",
        "value": "52 automated tests · 100% pass rate"
      },
      {
        "key": "report",
        "value": "Modular pytest-html suite execution report"
      }
    ],
    "modal_overview": "Modular Python + Pytest API test automation framework derived from the Insomnia specification for SkyChat / UpayChat, validating 79 endpoints across 9 modules with a 100% pass rate across 52 automated tests.",
    "modal_testing_json": [
      "Insomnia Spec Testing",
      "Modular REST API Suite",
      "Role & Shift Workflows",
      "HTML Test Reporting"
    ],
    "modal_tools_json": [
      "Python",
      "Pytest",
      "Requests",
      "Insomnia",
      "pytest-html"
    ],
    "modal_points_json": [
      "79 endpoints mapped across 9 functional modules (52 tests, 100% pass rate)",
      "Validates auth, admin, agent, chat, chat tag, shift, quick response, service type, and dashboard APIs",
      "Produces structured HTML execution reports for release sign-off"
    ],
    "position": 3,
    "is_visible": true
  },
  {
    "slug": "jonosheba-mobile-app-automation",
    "code": "AUTO-05",
    "category_key": "auto",
    "title": "Jonosheba Mobile App Automation",
    "subtitle": "Appium 2 · UiAutomator2 · Python · Pytest · POM",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "MOBILE AUTOMATION",
    "badge_variant": "pass",
    "secondary_badge_text": "Appium 2 · Android",
    "secondary_badge_variant": "cyan",
    "is_featured": true,
    "bullets_json": [
      "Built an Android E2E automation framework for the Citizen role: login, profile, complaint creation, tracking, and cancellation.",
      "Executed 20 automated mobile test cases on Android via Appium 2 and UiAutomator2.",
      "Documented 4 functional and localization defects in a formal QA audit report."
    ],
    "cta_label": "View Test Scope",
    "external_url": null,
    "external_label": null,
    "terminal_title": "jonosheba_android_pom",
    "terminal_badge": "20 ANDROID TESTS",
    "terminal_command": "$ pytest tests/android/ --driver=UiAutomator2",
    "terminal_rows_json": [
      {
        "key": "driver",
        "value": "Appium 2 + UiAutomator2 (Android)"
      },
      {
        "key": "role",
        "value": "Citizen role end-to-end mobile workflows"
      },
      {
        "key": "flows",
        "value": "Login, profile, complaint submit, track, cancel"
      },
      {
        "key": "cases",
        "value": "20 automated E2E Android test cases"
      },
      {
        "key": "audit",
        "value": "4 functional & localization defects logged"
      }
    ],
    "modal_overview": "Android mobile E2E test automation framework built with Appium 2, UiAutomator2, Python, Pytest, and Page Object Model for the Jonosheba citizen complaint mobile application.",
    "modal_testing_json": [
      "Android Mobile E2E",
      "Page Object Model (POM)",
      "Localization Testing",
      "QA Defect Audit"
    ],
    "modal_tools_json": [
      "Appium 2",
      "UiAutomator2",
      "Python",
      "Pytest"
    ],
    "modal_points_json": [
      "Automated Citizen role flows: login, profile, complaint creation, tracking, and cancellation",
      "Ran 20 automated test cases using Appium 2 + UiAutomator2",
      "Documented 4 functional and localization defects in a formal QA audit report"
    ],
    "position": 4,
    "is_visible": true
  },
  {
    "slug": "performance-testing-and-qa-tooling",
    "code": "AUTO-06",
    "category_key": "auto",
    "title": "Performance Testing & QA Tooling",
    "subtitle": "k6 · JavaScript · Python · Flask · OpenPyXL",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "PERFORMANCE & TOOLING",
    "badge_variant": "pass",
    "secondary_badge_text": "k6 · Flask · Gemini",
    "secondary_badge_variant": "cyan",
    "is_featured": true,
    "bullets_json": [
      "<strong>k6 Email Load Testing:</strong> Scripted bulk email load tests from CSV data sets with failed-request tracking and JSON result parsing.",
      "<strong>QA Auto Bug Reporter Pro:</strong> Built a Flask + Gemini Vision tool that converts defect screenshots directly into formatted bug report rows in Excel (<code>.xlsx</code>)."
    ],
    "cta_label": "View Tooling Scope",
    "external_url": null,
    "external_label": null,
    "terminal_title": "perf_and_qa_tooling",
    "terminal_badge": "k6 + AI TOOLING",
    "terminal_command": "$ k6 run email_load.js && flask run # bug-reporter-pro",
    "terminal_rows_json": [
      {
        "key": "load",
        "value": "k6 bulk email load scripts from CSV data sets"
      },
      {
        "key": "metrics",
        "value": "Failed-request capture & JSON summary parser"
      },
      {
        "key": "tool",
        "value": "QA Auto Bug Reporter Pro (Flask + Gemini Vision)"
      },
      {
        "key": "export",
        "value": "OpenPyXL formatted Excel bug report rows"
      }
    ],
    "modal_overview": "Custom performance testing scripts and internal QA productivity tooling: k6 CSV-driven email load tests with automated JSON parsing, plus QA Auto Bug Reporter Pro (Flask + Gemini Vision) for instant screenshot-to-Excel bug reporting.",
    "modal_testing_json": [
      "Load & Stress Testing",
      "JSON Result Parsing",
      "AI Screenshot Triage",
      "Excel Report Automation"
    ],
    "modal_tools_json": [
      "k6",
      "JavaScript",
      "Python",
      "Flask",
      "OpenPyXL",
      "Gemini Vision"
    ],
    "modal_points_json": [
      "k6 Email Load Testing: scripted bulk email load tests from CSV data sets with failed-request and JSON result parsing",
      "QA Auto Bug Reporter Pro: Flask + Gemini Vision tool turning screenshots into formatted Excel bug report rows"
    ],
    "position": 5,
    "is_visible": true
  },
  {
    "slug": "skyvat",
    "code": "PRJ-01",
    "category_key": "biz",
    "title": "SkyVAT",
    "subtitle": "VAT & Business Management",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Business & SaaS",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Purchase, sales, returns, inventory, stock transfer, and production (BOM) flows with VAT per transaction.",
      "Mushak forms, registers, and VAT returns reconciled accurately.",
      "Branch data isolation, role permissions, and REST APIs validated in Postman &amp; Pytest."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Enterprise VAT & business management software. Validated end-to-end commercial operations and ensured calculated VAT figures match Mushak forms, registers, and VAT returns.",
    "modal_testing_json": [
      "Functional",
      "Regression",
      "API Testing",
      "Branch Data Isolation",
      "Role Permissions"
    ],
    "modal_tools_json": [
      "Postman",
      "Swagger",
      "Pytest",
      "SQL"
    ],
    "modal_points_json": [
      "Purchase, sales, returns, inventory, stock transfer, and production (BOM) flows",
      "VAT per transaction, Mushak forms, registers, and VAT returns",
      "Branch data isolation and role-based permissions"
    ],
    "position": 6,
    "is_visible": true
  },
  {
    "slug": "skycrm",
    "code": "PRJ-02",
    "category_key": "biz",
    "title": "SkyCRM",
    "subtitle": "CRM & Workforce Management",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Business & SaaS",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Employee records and bulk upload, work assignments, and daily reports.",
      "Attendance and leave management workflows.",
      "Campaigns, accounts, dashboards, and role-based access control."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "CRM and workforce management platform. Validated employee records, bulk upload, assignments, daily reports, attendance, leave, campaigns, accounts, dashboards, and role-based access.",
    "modal_testing_json": [
      "Functional",
      "Regression",
      "Bulk Upload Validation",
      "Role-Based Access"
    ],
    "modal_tools_json": [
      "Postman",
      "Chrome DevTools"
    ],
    "modal_points_json": [
      "Employee records and Excel/CSV bulk upload validation",
      "Work assignments, daily reports, attendance, and leave flows",
      "Campaigns, accounts, dashboards, and role-based permissions"
    ],
    "position": 7,
    "is_visible": true
  },
  {
    "slug": "skysms",
    "code": "PRJ-03",
    "category_key": "biz",
    "title": "SkySMS",
    "subtitle": "SMS Gateway & APIs",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Business & SaaS",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Bulk and single SMS, OTP, and transactional messages alongside customer accounts.",
      "SMS APIs tested in Postman for auth and input validation.",
      "HTTP status codes, error handling, and k6 throughput checks."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "High-volume SMS gateway system. Validated bulk and single SMS dispatch, OTP and transactional messaging, customer accounts, and REST APIs in Postman.",
    "modal_testing_json": [
      "Functional",
      "API Testing",
      "Auth & Validation",
      "Error Handling"
    ],
    "modal_tools_json": [
      "Postman",
      "Swagger",
      "k6"
    ],
    "modal_points_json": [
      "Bulk and single SMS, OTP, and transactional messages",
      "Customer account balance and dispatch tracking",
      "SMS APIs in Postman for auth, validation, status codes, and errors"
    ],
    "position": 8,
    "is_visible": true
  },
  {
    "slug": "skydatamanager",
    "code": "PRJ-04",
    "category_key": "biz",
    "title": "SkyDataManager",
    "subtitle": "Bulk Data Processing",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Business & SaaS",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Excel/CSV import and export pipelines with strict validation rules.",
      "Duplicate detection across large datasets.",
      "Background jobs, job reports, and live notifications."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Bulk data processing engine for Excel/CSV import and export. Tested validation rules, duplicate detection, asynchronous background jobs, job reports, and live notifications.",
    "modal_testing_json": [
      "Functional",
      "Data Validation",
      "Duplicate Detection",
      "Background Jobs"
    ],
    "modal_tools_json": [
      "Postman",
      "Pandas",
      "Excel / CSV",
      "SQL"
    ],
    "modal_points_json": [
      "Excel/CSV import and export with field validation rules",
      "Duplicate detection and corrupt row handling",
      "Background jobs, job reports, and live notification triggers"
    ],
    "position": 9,
    "is_visible": true
  },
  {
    "slug": "skychat",
    "code": "PRJ-05",
    "category_key": "biz",
    "title": "SkyChat",
    "subtitle": "Customer Messaging Platform",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Business & SaaS",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Live chat workflows, agent and admin shifts, and dashboard views.",
      "Quick responses, chat tags, and service type configurations.",
      "79 REST API endpoints automated across 9 modules via Pytest."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Customer messaging platform (SkyChat / UpayChat). Tested live chat workflows, agent and admin shifts, quick responses, chat tags, service types, dashboard metrics, and 79 REST APIs.",
    "modal_testing_json": [
      "Live Chat Workflows",
      "Shift Management",
      "API Testing",
      "API Automation"
    ],
    "modal_tools_json": [
      "Insomnia",
      "Python",
      "Pytest",
      "Requests"
    ],
    "modal_points_json": [
      "Live chat workflows, agent and admin shifts, and dashboard states",
      "Quick responses, chat tags, and service types validation",
      "REST API validation and 52-test Pytest suite (100% pass rate)"
    ],
    "position": 10,
    "is_visible": true
  },
  {
    "slug": "sky-emp-portal",
    "code": "PRJ-06",
    "category_key": "biz",
    "title": "Sky EMP Portal",
    "subtitle": "Employee Portal Web App",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Business & SaaS",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Functional and UI testing across all employee self-service modules.",
      "Strict form and field-level input validation checks.",
      "Role-based access control (RBAC) verification across user tiers."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Internal employee portal web application. Performed functional, UI, and form validation testing across portal modules with role-based access checks.",
    "modal_testing_json": [
      "Functional Testing",
      "UI Testing",
      "Form Validation",
      "Role-Based Access"
    ],
    "modal_tools_json": [
      "Chrome DevTools",
      "Postman"
    ],
    "modal_points_json": [
      "End-to-end functional and UI validation across employee portal modules",
      "Form validation rules and negative input boundary checks",
      "Role-based access control checks across employee and admin permissions"
    ],
    "position": 11,
    "is_visible": true
  },
  {
    "slug": "skycrawler",
    "code": "PRJ-07",
    "category_key": "biz",
    "title": "SkyCrawler",
    "subtitle": "Web Crawling & Data Extraction",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Business & SaaS",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Crawl setup, job configuration, and execution runs.",
      "Accuracy verification of extracted structured data records.",
      "Error handling, retry behavior, and results output formats."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Web crawling and automated data extraction system. Validated crawl setup and runs, accuracy of extracted data, error handling, and results output.",
    "modal_testing_json": [
      "Crawl Configuration",
      "Data Accuracy",
      "Error Handling",
      "Output Validation"
    ],
    "modal_tools_json": [
      "Chrome DevTools",
      "Postman",
      "CSV / JSON"
    ],
    "modal_points_json": [
      "Crawl setup parameters and job execution lifecycle",
      "Accuracy verification of extracted fields against source pages",
      "Graceful error handling on failed URLs and structured results output"
    ],
    "position": 12,
    "is_visible": true
  },
  {
    "slug": "codezzi-hiring-desk",
    "code": "PRJ-08",
    "category_key": "biz",
    "title": "Codezzi Hiring Desk",
    "subtitle": "Applicant Tracking System",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Business & SaaS",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Dashboard, hiring pipeline, candidate records, and talent pool.",
      "Interview scheduling, email templates, and SMTP delivery logs.",
      "Backed by a 93-test Selenium 4 Page Object Model E2E suite."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Internal Applicant Tracking System (ATS). Validated dashboard metrics, hiring pipeline stages, candidate records, talent pool, interview scheduling, email templates, and logs—also automated with 93 Selenium 4 E2E tests.",
    "modal_testing_json": [
      "ATS Pipeline",
      "CV Parsing",
      "Email Templates & Logs",
      "Selenium E2E"
    ],
    "modal_tools_json": [
      "Selenium 4",
      "Pytest",
      "ReportLab",
      "Chrome DevTools"
    ],
    "modal_points_json": [
      "Dashboard metric consistency, hiring pipeline transitions, and candidate records",
      "Talent pool filtering, interview scheduling, email templates, and SMTP logs",
      "Automated via 93 Selenium 4 POM tests across 13 admin pages"
    ],
    "position": 13,
    "is_visible": true
  },
  {
    "slug": "ai-powered-google-ads-manager",
    "code": "PRJ-09",
    "category_key": "biz",
    "title": "AI-Powered Google Ads Manager",
    "subtitle": "Campaign Management Platform",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Business & SaaS",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Full campaign builder for Search, Display, and Performance Max.",
      "Bidding, keywords, ads, budget rules, and strict field validation.",
      "Agency and self-managed account modes verified end-to-end."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "AI-powered Google Ads campaign management platform. Validated the full campaign builder for Search, Display, and Performance Max across bidding, keywords, ads, budget, field validation, and agency vs. self-managed modes.",
    "modal_testing_json": [
      "End-to-End",
      "Multi-Step Forms",
      "Validation Rules",
      "Multi-Mode RBAC"
    ],
    "modal_tools_json": [
      "Chrome DevTools",
      "Postman"
    ],
    "modal_points_json": [
      "Search, Display, and Performance Max campaign builder flows",
      "Bidding strategies, keywords, ad copies, budget rules, and field validation",
      "Agency and self-managed account switching and isolation"
    ],
    "position": 14,
    "is_visible": true
  },
  {
    "slug": "omni-manager",
    "code": "PRJ-10",
    "category_key": "biz",
    "title": "Omni Manager",
    "subtitle": "Business Management System",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Business & SaaS",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Functional testing across core operational business modules.",
      "Pre-release regression cycles verifying bug fixes and side effects.",
      "UI consistency, form submissions, and workflow validation."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Integrated business management system. Executed functional and regression testing across core business modules prior to release deployments.",
    "modal_testing_json": [
      "Functional Testing",
      "Regression Testing",
      "Workflow Validation"
    ],
    "modal_tools_json": [
      "Chrome DevTools",
      "Postman"
    ],
    "modal_points_json": [
      "Functional and regression verification across core business modules",
      "Structured defect logging, triage, and post-fix retesting"
    ],
    "position": 15,
    "is_visible": true
  },
  {
    "slug": "hospital-erp",
    "code": "PRJ-11",
    "category_key": "biz",
    "title": "Hospital ERP",
    "subtitle": "Ignite Technology · Healthcare ERP",
    "organization": "Ignite Technology",
    "badge_text": "Business & SaaS",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Functional and user acceptance testing (UAT) across core hospital modules.",
      "Wrote and executed test cases, logged UI/functional bugs, and verified fixes.",
      "Supported hospital staff during rollout and relayed feedback to the product team."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Hospital ERP tested during my QA internship at Ignite Technology. Executed functional and UAT cycles across core clinical and administrative modules while supporting hospital staff on-site.",
    "modal_testing_json": [
      "Functional Testing",
      "User Acceptance (UAT)",
      "UI & Bug Verification"
    ],
    "modal_tools_json": [
      "Manual QA",
      "Test Case Design",
      "Bug Tracking"
    ],
    "modal_points_json": [
      "Functional and user acceptance testing across core hospital ERP modules",
      "Authored test cases, logged UI/functional defects, and verified developer fixes",
      "Supported hospital staff and fed usability insights back to product engineering"
    ],
    "position": 16,
    "is_visible": true
  },
  {
    "slug": "prime-bank-foundation",
    "code": "PRJ-12",
    "category_key": "web",
    "title": "Prime Bank Foundation",
    "subtitle": "4 Websites + CMS & Grant Portal",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Web, CMS & Mobile",
    "badge_variant": "pass",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Foundation, Eye Hospital, Nursing College, and School sites + custom CMS.",
      "Research Grant Portal: sign-up, drafts, applications, multi-stage review &amp; alerts.",
      "Also automated via Playwright E2E + RBAC/IDOR security suite."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Four institutional web portals (Foundation, Eye Hospital, Nursing College, School) with their CMS panels, plus the Research Grant Portal covering sign-up, applications, multi-stage review, notifications, and Playwright RBAC/IDOR security automation.",
    "modal_testing_json": [
      "Cross-Browser CMS",
      "Grant Workflow",
      "Playwright E2E",
      "RBAC / IDOR Security"
    ],
    "modal_tools_json": [
      "Playwright",
      "Pytest",
      "Chrome DevTools"
    ],
    "modal_points_json": [
      "Verified Foundation, Eye Hospital, Nursing College, and School websites and CMS",
      "Validated Research Grant Portal sign-up, applications, multi-stage review, and notifications",
      "Automated multi-role E2E and RBAC/IDOR security checks with Playwright"
    ],
    "position": 17,
    "is_visible": true
  },
  {
    "slug": "bangladesh-athletics-fed",
    "code": "PRJ-13",
    "category_key": "web",
    "title": "Bangladesh Athletics Fed.",
    "subtitle": "Bilingual Site + CMS",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Web, CMS & Mobile",
    "badge_variant": "pass",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Athlete profiles, events, competitions, national records, and rankings.",
      "Dual Bangla and English localization and UTF-8 accuracy verified.",
      "Event registration flows and CMS admin role permissions tested."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Bilingual national athletics portal and CMS. Validated athlete profiles, events, competitions, national records, and rankings in both Bangla and English alongside registration flows and admin roles.",
    "modal_testing_json": [
      "Bilingual Localization",
      "Registration Flows",
      "CMS Roles"
    ],
    "modal_tools_json": [
      "Chrome DevTools",
      "Cross-Browser QA"
    ],
    "modal_points_json": [
      "Athlete profiles, events, competitions, national records, and rankings in Bangla & English",
      "Registration workflow validation and admin CMS role permissions"
    ],
    "position": 18,
    "is_visible": true
  },
  {
    "slug": "jonosheba",
    "code": "PRJ-14",
    "category_key": "web",
    "title": "Jonosheba",
    "subtitle": "Citizen Complaint System · Web + Android",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Web, CMS & Mobile",
    "badge_variant": "pass",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Complaint submission with media &amp; location, tracking IDs, and cancellation.",
      "Privacy isolation checks plus MP and Chairman role dashboards.",
      "Citizen Android flows automated with 20 Appium 2 E2E test cases."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Citizen complaint management system across Web and Android mobile. Validated complaint submission with media and location, tracking IDs, privacy isolation, cancellation, MP & Chairman dashboards, plus Appium 2 mobile automation.",
    "modal_testing_json": [
      "Web & Android QA",
      "Privacy Isolation",
      "Appium 2 E2E",
      "Localization Audit"
    ],
    "modal_tools_json": [
      "Appium 2",
      "UiAutomator2",
      "Pytest",
      "Postman"
    ],
    "modal_points_json": [
      "Complaint submission with media & location, tracking IDs, and cancellation",
      "Privacy isolation and MP & Chairman role dashboards",
      "20 automated Android test cases + QA audit report documenting 4 defects"
    ],
    "position": 19,
    "is_visible": true
  },
  {
    "slug": "donor-connect",
    "code": "PRJ-15",
    "category_key": "web",
    "title": "Donor Connect",
    "subtitle": "Android Mobile App",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Web, CMS & Mobile",
    "badge_variant": "pass",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Manual functional and UI testing on real Android devices.",
      "Verified app install, launch, and core donor/user workflows.",
      "Form input validation, edge cases, and structured defect reporting."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Android mobile application tested directly on real devices: install and launch verification, core user flows, form validation, UI layout checks, and defect reporting.",
    "modal_testing_json": [
      "Real-Device Android QA",
      "Functional & UI",
      "Form Validation",
      "Defect Reporting"
    ],
    "modal_tools_json": [
      "Android Real Devices",
      "ADB / Logs"
    ],
    "modal_points_json": [
      "Real-device install, launch, and session stability checks",
      "Core user workflows, UI responsiveness, and form validation",
      "Structured defect reporting with device environment and screenshots"
    ],
    "position": 20,
    "is_visible": true
  },
  {
    "slug": "codezzi-corporate-website",
    "code": "PRJ-16",
    "category_key": "web",
    "title": "Codezzi Corporate Website",
    "subtitle": "Company Site + CMS",
    "organization": "Codezzi (A SkyTech Venture)",
    "badge_text": "Web, CMS & Mobile",
    "badge_variant": "pass",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "All public pages, navigation flows, and client contact forms.",
      "CMS modules: services, portfolio, team, job posts, and blog.",
      "Verified CMS-published updates directly on the live production site."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Official Codezzi company website and custom CMS. Verified all public pages and forms, plus CMS modules for services, portfolio, team, job posts, and blog on the live site.",
    "modal_testing_json": [
      "Form Validation",
      "CMS Publishing",
      "Live Site Verification",
      "Responsive QA"
    ],
    "modal_tools_json": [
      "Chrome DevTools",
      "Cross-Browser QA"
    ],
    "modal_points_json": [
      "All public pages and lead/contact forms verified end-to-end",
      "CMS modules for services, portfolio, team, job posts, and blog checked on live site"
    ],
    "position": 21,
    "is_visible": true
  },
  {
    "slug": "sohoj-pathshala",
    "code": "IND-01",
    "category_key": "indep",
    "title": "Sohoj Pathshala",
    "subtitle": "Multi-Tenant School Management SaaS",
    "organization": "Independent QA Project",
    "badge_text": "Independent QA",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Full QA cycle on multi-tenant school setup, CMS, and theme studio.",
      "Playwright E2E automation covering core tenant onboarding and admin flows.",
      "Color contrast checks and responsive audits at <code>360px</code> and <code>768px</code>."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Multi-tenant school management SaaS. Executed a full QA cycle on school setup, CMS, and theme studio, alongside Playwright E2E automation, accessibility contrast checks, and responsive audits at 360px and 768px.",
    "modal_testing_json": [
      "Full QA Cycle",
      "Playwright E2E",
      "Contrast Checks",
      "Responsive (360px / 768px)"
    ],
    "modal_tools_json": [
      "Playwright",
      "Chrome DevTools",
      "Multi-Tenant SaaS"
    ],
    "modal_points_json": [
      "School setup, CMS, and theme studio verified end-to-end",
      "Playwright E2E test coverage across core flows",
      "WCAG contrast verification and responsive audits at 360px and 768px"
    ],
    "position": 22,
    "is_visible": true
  },
  {
    "slug": "bondua-daulatpur-high-school",
    "code": "IND-02",
    "category_key": "indep",
    "title": "Bondua Daulatpur High School",
    "subtitle": "School Website & ERP",
    "organization": "Independent QA Project",
    "badge_text": "Independent QA",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "70+ functional, validation, RBAC, and responsive test cases executed.",
      "Tested student admissions and automated marksheet generator flows.",
      "Verified bilingual pages and admin CMS management workflows."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Comprehensive school website and ERP system. Authored and executed 70+ functional, validation, RBAC, and responsive test cases across admissions, marksheet generator, bilingual pages, and admin CMS.",
    "modal_testing_json": [
      "70+ Test Cases",
      "Validation & RBAC",
      "Bilingual Pages",
      "Responsive QA"
    ],
    "modal_tools_json": [
      "Chrome DevTools",
      "Manual Test Matrix"
    ],
    "modal_points_json": [
      "70+ functional, validation, RBAC, and responsive test cases",
      "Admissions workflow and marksheet generator accuracy checks",
      "Bilingual public pages and admin CMS verification"
    ],
    "position": 23,
    "is_visible": true
  },
  {
    "slug": "cuespace",
    "code": "IND-03",
    "category_key": "indep",
    "title": "CueSpace",
    "subtitle": "Event & Notification SaaS",
    "organization": "Independent QA Project",
    "badge_text": "Independent QA",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "Automated API, timezone, recurrence, and snooze tests with Python <code>unittest</code> &amp; <code>httpx</code>.",
      "Executed TypeScript static type checks across the codebase.",
      "Achieved 15/15 automated tests passing cleanly."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "Event and notification SaaS platform. Built and executed API, timezone, recurrence, and snooze test suites with Python unittest and httpx alongside TypeScript type checks—achieving 15/15 passing tests.",
    "modal_testing_json": [
      "API Testing",
      "Timezone & Recurrence",
      "Snooze Logic",
      "TypeScript Checks"
    ],
    "modal_tools_json": [
      "Python unittest",
      "httpx",
      "TypeScript"
    ],
    "modal_points_json": [
      "API, timezone conversion, event recurrence, and snooze tests via Python unittest & httpx",
      "TypeScript type-safety checks verified alongside test runs",
      "15/15 automated test cases passed"
    ],
    "position": 24,
    "is_visible": true
  },
  {
    "slug": "scopeguard-ai",
    "code": "IND-04",
    "category_key": "indep",
    "title": "ScopeGuard AI",
    "subtitle": "Web App + Chrome Extension",
    "organization": "Independent QA Project",
    "badge_text": "Independent QA",
    "badge_variant": "cyan",
    "secondary_badge_text": null,
    "secondary_badge_variant": null,
    "is_featured": false,
    "bullets_json": [
      "End-to-end functional and UI testing across web app and Chrome extension.",
      "Validated AI scope creep checks and change order generation flows.",
      "Tested the end-to-end client approval workflow and state updates."
    ],
    "cta_label": "View Test Details",
    "external_url": null,
    "external_label": null,
    "terminal_title": null,
    "terminal_badge": null,
    "terminal_command": null,
    "terminal_rows_json": [],
    "modal_overview": "ScopeGuard AI web application and companion Chrome extension. Executed end-to-end functional and UI testing across scope checks, change orders, and the client approval flow.",
    "modal_testing_json": [
      "End-to-End Functional",
      "UI Testing",
      "Chrome Extension QA",
      "Approval Workflows"
    ],
    "modal_tools_json": [
      "Chrome Extension DevTools",
      "Web App QA"
    ],
    "modal_points_json": [
      "Synchronized testing between Chrome extension and web application",
      "Scope checks, change orders, and client approval workflow verification"
    ],
    "position": 25,
    "is_visible": true
  }
] as const;
