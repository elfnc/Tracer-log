
# DailyLog — TODO

> Personal Worklog & Daily Report Generator
>
> Challenge: Week 1
> Target: 7 Days
> Status: Completed

---

## Day 1 — Project Foundation

### Project Setup
- [x] Initialize Vue 3 + Vite + TypeScript
- [x] Setup Tailwind CSS
- [x] Install Pinia
- [x] Install Dexie.js
- [x] Install Lucide Vue
- [x] Install date-fns
- [x] Setup project folder structure

### UI Foundation
- [x] Define color palette
- [x] Define typography (Plus Jakarta Sans)
- [x] Setup dark mode
- [x] Create application layout
- [x] Create sidebar navigation
- [x] Create responsive layout
- [x] Create reusable button component
- [x] Create reusable input component
- [x] Create reusable modal component
- [x] Create reusable badge component

### Navigation
- [x] Dashboard page
- [x] Kanban Board page
- [x] Daily Report page
- [x] Work History page
- [x] Settings page

---

## Day 2 — Work Management

### Data Layer
- [x] Define Work interface
- [x] Define WorkStatus type
- [x] Setup Dexie database
- [x] Create works table
- [x] Create work repository
- [x] Create Pinia work store

### Work CRUD
- [x] Create Add Work form
- [x] Input R# number
- [x] Input customer name
- [x] Select work status
- [x] Select work date
- [x] Add work notes
- [x] Implement create work
- [x] Implement edit work
- [x] Implement delete work
- [x] Implement work detail modal
- [x] Add form validation
- [x] Add confirmation dialog for delete

### Work Notes
- [x] Add notes field to work detail
- [x] Implement notes editing
- [x] Persist notes to IndexedDB
- [x] Show notes indicator on work card
- [x] Ensure notes are internal only

---

## Day 3 — Kanban Board

### Kanban Layout
- [x] Create Kanban Board layout
- [x] Create PROGRESS column
- [x] Create SELESAI column
- [x] Create REVISI PROGRESS column
- [x] Create REVISI SELESAI column
- [x] Create Work Card component
- [x] Display R# on work card
- [x] Display customer on work card
- [x] Display notes indicator
- [x] Display work date

### Kanban Interaction
- [x] Implement drag and drop
- [x] Update work status when moved
- [x] Persist status changes
- [x] Click card to open work detail
- [x] Add search by R#
- [x] Add search by customer
- [x] Add date filter
- [x] Add empty state per column
- [x] Add loading / error state where applicable

---

## Day 4 — Daily Report Generator

### Report Data
- [x] Define DailyReport interface
- [x] Setup daily_reports table in Dexie
- [x] Create report repository
- [x] Create report store
- [x] Implement report generation logic
- [x] Filter work by selected report date
- [x] Sort work by creation time
- [x] Format date in Indonesian
- [x] Read profile data for report header

### Report Template
- [x] Implement report header
- [x] Display employee name
- [x] Display division
- [x] Display position
- [x] Generate work list
- [x] Display R# / customer / status
- [x] Exclude work notes from generated report
- [x] Handle empty report

### Report UI
- [x] Create date picker
- [x] Create report preview
- [x] Create Copy Report button
- [x] Implement clipboard functionality
- [x] Show copy success feedback
- [x] Implement save report
- [x] Implement report history
- [x] Implement regenerate report

### Report Format Validation
- [x] Validate weekday formatting
- [x] Validate date formatting
- [x] Validate uppercase status
- [x] Validate line break formatting
- [x] Validate report output against company format

---

## Day 5 — Dashboard & Profile

### Dashboard
- [x] Create dashboard layout
- [x] Display today's total work
- [x] Display completed work count
- [x] Display progress work count
- [x] Display revision work count
- [x] Display recent works
- [x] Add quick action to create work
- [x] Add shortcut to Daily Report
- [x] Add dashboard date display

### Personal Profile
- [x] Define Profile interface
- [x] Setup profiles table in Dexie
- [x] Create profile store
- [x] Create profile settings form
- [x] Input employee name
- [x] Input division
- [x] Input position
- [x] Save profile
- [x] Load profile on app initialization
- [x] Update report header from profile

### UI Refinement
- [x] Refine dashboard spacing
- [x] Refine work card appearance
- [x] Refine modal appearance
- [x] Refine form validation feedback
- [x] Add responsive behavior for mobile
- [x] Check dark mode consistency

---

## Day 6 — Work History & Testing

### Work History
- [x] Create Work History page
- [x] Display historical works
- [x] Filter by date
- [x] Filter by status
- [x] Search by R#
- [x] Search by customer
- [x] Open work detail from history
- [x] Edit work from history

### Testing
- [x] Test create work
- [x] Test edit work
- [x] Test delete work
- [x] Test notes persistence
- [x] Test Kanban drag and drop
- [x] Test status persistence
- [x] Test date filtering
- [x] Test report generation
- [x] Test clipboard copy
- [x] Test report history
- [x] Test profile persistence
- [x] Test browser refresh persistence
- [x] Test empty states
- [x] Test responsive layout

### Critical Validation
- [x] Notes never appear in report
- [x] Report only includes work from selected date
- [x] Work status matches current data
- [x] Profile changes affect newly generated reports
- [x] Saved report content remains consistent
- [x] No duplicate work caused by repeated actions

---

## Day 7 — Finalization

### Documentation
- [x] Create README.md
- [x] Write project overview
- [x] Write feature list
- [x] Document tech stack
- [x] Document installation steps
- [x] Document usage instructions
- [x] Add screenshots
- [x] Document local-first data storage
- [x] Document known limitations

### Release
- [x] Run production build
- [x] Fix build errors
- [x] Fix console errors
- [x] Perform final UI review
- [x] Test real daily report workflow
- [x] Prepare GitHub repository
- [x] Publish MVP

### Retrospective
- [x] Record completed features
- [x] Record bugs found during usage
- [x] Record improvements for future version
- [x] Evaluate usefulness in actual work

---

## Future Development — Out of Scope

### Productivity
- [ ] Pomodoro timer
- [ ] Focus session history
- [ ] Desktop notification

### Data
- [ ] Export report to TXT
- [ ] Export works to CSV
- [x] Backup data to JSON
- [x] Restore data from JSON

### Desktop
- [ ] PWA installation
- [ ] Windows tray application
- [ ] Desktop application with Tauri

### Analytics
- [ ] Weekly work summary
- [ ] Monthly work summary
- [ ] Work status statistics
- [ ] Revision statistics

---

## Definition of Done

- [x] All MVP features implemented
- [x] Work CRUD works correctly
- [x] Kanban Board works correctly
- [x] Notes are persisted
- [x] Daily Report Generator produces correct output
- [x] Notes are excluded from reports
- [x] Copy Report works
- [x] Work History works
- [x] Profile settings work
- [x] Data persists after browser refresh
- [x] Production build succeeds
- [x] README is complete
- [x] MVP is usable in daily work

---


---

## Daily Report Enhancement — Image Report & WhatsApp Sharing

> Generate visual daily report as PNG and share it directly through supported apps.
>
> Status: High Priority

### Report Image Generator

#### Report Template
- [x] Create dedicated image report template
- [x] Design report card layout based on DailyLog color palette
- [x] Use Plus Jakarta Sans typography
- [x] Display report title
- [x] Display report date in Indonesian
- [x] Display employee profile
- [x] Display total work count
- [x] Display work status summary
- [x] Display work detail list (R- OR R# OR S- OR S# OR D- OR D# / customer / deskripsi pekerjaan (jika diisi user) / status)
- [x] Add DailyLog branding / footer
- [x] Support dynamic report content
- [x] Handle long work lists
- [x] Handle empty report
- [x] Ensure layout consistency across different report sizes

### Task Image Attachments

- [x] Add image upload to Work Detail
- [x] Support multiple images per task
- [x] Generate image previews
- [x] Display thumbnails beside task details
- [x] Implement image preview modal
- [x] Implement image deletion
- [x] Store image files locally using IndexedDB (Dexie)
- [x] Associate images with their respective work ID
- [x] Persist attachments after browser refresh
- [x] Validate file type and file size
- [x] Ensure attachments are not uploaded to external servers
- [x] Handle attachment cleanup when a work is deleted

### Image Generation

- [x] Install html-to-image library
- [x] Create report image generation utility
- [x] Convert report template to PNG
- [x] Generate high-resolution image
- [x] Implement image preview
- [x] Implement download report image
- [x] Generate filename based on report date
- [x] Handle image generation errors

### WhatsApp Sharing

- [x] Implement native image sharing via Web Share API
- [x] Check file sharing support using navigator.canShare()
- [x] Share generated PNG through native share sheet
- [x] Add WhatsApp as share destination when available
- [x] Allow user to select WhatsApp group manually
- [x] Add fallback to download PNG when file sharing is unsupported
- [x] Keep existing Copy Report Text functionality
- [x] Allow sharing text report separately

### Daily Report UI Enhancement

- [x] Add Generate Image button
- [x] Add image preview modal
- [x] Add Download Image button
- [x] Add Share to WhatsApp button
- [x] Add Copy Text button
- [x] Add regenerate image action
- [x] Show loading state during image generation
- [x] Show success/error feedback

### Testing

- [ ] Test PNG generation
- [ ] Test image quality and resolution
- [ ] Test short report layout
- [ ] Test long report layout
- [ ] Test image with multiple work statuses
- [ ] Test image with long customer names
- [ ] Test download functionality
- [ ] Test Web Share API on supported mobile browsers
- [ ] Test WhatsApp sharing flow
- [ ] Test unsupported browser fallback
- [ ] Test image generation after report regeneration

### Critical Validation

- [x] Image report data matches text report
- [x] No internal work notes appear in image
- [x] Report date matches selected date
- [x] Employee profile matches current settings
- [x] Total work count matches report data
- [x] Work status summary is accurate
- [x] No missing or duplicated work entries
- [x] Image is readable when viewed in WhatsApp
- [x] Text report remains functional independently of image report

---

---

## Admin Report — Manual Map Report Management & Generator

> Manual map report management for engraving handover: create report, add R# & SPP items, attach multiple proof photos, validate, and generate standardized WhatsApp text.
>
> Status: Planned (Spec: `admin_report_plan.md`)

### Phase 1 — Fondasi Modul & Cleanup Legacy

#### Module Setup (Completed)
- [x] Create Admin Report Generator page
- [x] Add Admin Report navigation
- [x] Create dedicated admin report layout
- [x] Define AdminReport interface
- [x] Setup admin_reports table in Dexie
- [x] Create admin report repository
- [x] Create admin report store
- [x] Implement report date selection

#### Legacy Cleanup & New Map Report Data Model (Completed)
- [x] Remove legacy WhatsApp import & parser types (`DesignerReport`, `AdminTask`, `ParsingWarning`, `ParsingResult`)
- [x] Define `AdminMapItem` (`id`, `rNumber`, `sppNumber`, `order`)
- [x] Define `AdminReportAttachment` (`id`, `reportId`, `blob`, `fileName`, `mimeType`, `size`, `createdAt`)
- [x] Update `AdminReport` model (`title`, `startDate`, `endDate`, `items`, `generatedContent`)
- [x] Upgrade Dexie schema (`v6`) for `adminReports` (`startDate`, `endDate`) & migrate legacy fields
- [x] Update `admin-report.repository.ts`, `admin-report.store.ts`, and `AdminReportPage.vue` copy

---

### Phase 2 — Create Report & Manual Map Input

#### Report Header Form
- [x] Add report title input (e.g. *Laporan turun map di engraving*)
- [x] Add start date (`startDate`) & end date (`endDate`) inputs
- [x] Support single-day report (`startDate === endDate`) and date range
- [x] Validate `endDate >= startDate`
- [x] Format Indonesian report date / date range label

#### Manual Map Items Management
- [x] Add `Tambah Map` action to append row efficiently
- [x] Input `Nomor R#` (preserve exact string, trim outer whitespace)
- [x] Input `Nomor SPP` (preserve exact string, trim outer whitespace)
- [x] Edit existing map row inline
- [x] Delete map row with confirmation or undo-friendly UX
- [x] Reorder map items (move up / move down)
- [x] Calculate total map count automatically

---

### Phase 3 — Multiple Proof Photos Attachment (Local Blob)

- [x] Add `adminReportAttachments` table in Dexie (`id, reportId, createdAt`)
- [x] Add report-level multiple image upload (`PNG`, `JPG`, `WEBP`)
- [x] Validate file type and file size before saving
- [x] Store images locally as `Blob` in IndexedDB (never upload externally)
- [x] Display proof photo gallery preview in report editor & review
- [x] Support add, remove, and full-size preview actions per photo
- [x] Reload persisted image `Blob`s after browser refresh
- [x] Cleanup attachment `Blob`s when parent `AdminReport` is deleted

---

### Phase 4 — Validation & Review

- [x] Categorize validation states: `Valid`, `Needs Attention`, `Invalid`
- [x] Detect empty required fields (`title`, `startDate`, `endDate`, `rNumber`, `sppNumber`)
- [x] Detect duplicate `R#` numbers and show warning (without auto-deleting)
- [x] Display total map count and validation summary before generate
- [x] Allow editing all fields & items during review stage

---

### Phase 5 — Output Generation (WhatsApp Text & Proof Photos)

#### WhatsApp Text Generator
- [x] Create Admin Report text formatter (`{title} hari, {startDate} - {endDate}` + `{rNumber} SPP {sppNumber}` per line)
- [x] Live preview of generated WhatsApp text
- [x] Add 1-click Copy Report Text button with toast feedback

#### Proof Photos Export & Share
- [x] Add Download proof photos action (per photo or all attached proof photos)
- [x] Add Share proof photos via Web Share API (`navigator.canShare({ files })`) with download fallback

---

### Phase 6 — Report History, Persistence & Backup Compatibility

- [ ] Save generated `AdminReport` to IndexedDB
- [ ] Display saved Admin Report history list
- [ ] Search / filter saved reports by date or title
- [ ] Open saved report detail & edit existing report
- [ ] Regenerate WhatsApp text output after editing
- [ ] Delete saved report with confirmation modal
- [ ] Include `adminReports` in DailyLog JSON Backup & Restore (`backupParser.ts` / `backupRestore.ts`)

---

### Phase 7 — Testing & Critical Validation

#### Functional & Validation Testing
- [ ] Test single-day and multi-day date range formatting
- [ ] Test validation when `endDate < startDate`
- [ ] Test adding, editing, reordering, and deleting map items
- [ ] Test duplicate `R#` warning behavior
- [ ] Test `R#` & `SPP` string preservation (no altered digits or prefixes)
- [ ] Test multiple proof photos upload, preview, delete, and refresh persistence
- [ ] Test WhatsApp text copy & proof photos download / share
- [ ] Test saved report edit & regenerate flow
- [ ] Test responsive layout & dark mode consistency

#### Critical Validation
- [ ] Generated WhatsApp text matches exact format (`{title} hari, ...` + `{rNumber} SPP {sppNumber}`)
- [ ] No `R#` or `SPP` value is silently altered or discarded
- [ ] Proof photos are stored strictly local (`Blob` in IndexedDB)
- [ ] Personal Worklog (`Workspace`) & Daily Report remain completely unaffected
- [ ] Existing Backup & Restore remain functional

---

## Future Enhancement — Admin Report

- [ ] Export Admin Report summary to CSV / Excel
- [ ] Quick template presets for recurring report titles (e.g. *Engraving*, *Rotary*, *Digital*)
- [ ] Weekly / monthly map count recap statistics
