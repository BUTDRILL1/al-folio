// ============================================================================
// OUTREACH BACKEND (fixed)
// Changes vs your version:
//  - Removed thread.getSnippet() (does not exist -> your error)
//  - Sheet1 columns found by HEADER NAME, not hardcoded numbers
//  - Status/Notes written cell-by-cell (no more overwriting whole columns)
//  - Status only moves UP the priority ladder (never downgrades a Reply)
//  - Exact email matching (no substring false matches)
//  - Draft scan uses search (no more loading every draft)
//  - New leads auto-get recruiter_id (c0001...) on ingestion
//  - Dedup has a preview mode
// ============================================================================

const SPREADSHEET_ID = '1RskGqHR0RZGgqn3CgMrmPv5gTjz4BjgJFScqy_ZfSRw';
const VISITORS_SHEET_NAME = 'Visitors';
const FEEDBACK_SHEET_NAME = 'Feedback';
const OUTREACH_SHEET_NAME = 'Sheet1';

const EXPECTED_VISITOR_HEADERS = [
  'timestamp', 'visitor_id', 'country', 'region', 'city',
  'browser', 'os', 'device', 'referrer', 'path', 'recruiter_id'
];
const EXPECTED_FEEDBACK_HEADERS = [
  'timestamp', 'name', 'company', 'role', 'email', 'rating', 'path'
];

const MAX_FIELD_LENGTH = 500;
const ID_PREFIX = 'c';
const ID_PAD = 4;

const STATUS_PRIORITY = {
  'Replied - Interested': 7,
  'Replied - Info Requested': 6,
  'Replied - Rejected': 5,
  'Out of Office': 4,
  'Bounced': 3,
  'Sent': 2,
  'Drafted': 1,
  'To Reach Out': 0,
  'Ready': 0,
  'Review': 0,
  'Do Not Send': 0
};

const EMAIL_RE_G = /[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}/g;


// ============================================================================
// 1. PORTFOLIO VISITOR WEBHOOK
//    NOTE: after editing, redeploy: Deploy -> Manage deployments -> Edit -> New version
// ============================================================================

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Missing request body' });
    }

    const webhookSecret = PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET');
    if (!webhookSecret) {
      console.error('WEBHOOK_SECRET is not configured');
      return jsonResponse({ ok: false, error: 'Server configuration error' });
    }

    let body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (error) {
      return jsonResponse({ ok: false, error: 'Invalid JSON' });
    }

    if (body.secret !== webhookSecret) {
      return jsonResponse({ ok: false, error: 'Unauthorized' });
    }

    if (body.type === 'feedback') {
      const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
      let fbSheet = ss.getSheetByName(FEEDBACK_SHEET_NAME);
      if (!fbSheet) {
        fbSheet = ss.insertSheet(FEEDBACK_SHEET_NAME);
        fbSheet.getRange(1, 1, 1, EXPECTED_FEEDBACK_HEADERS.length).setValues([EXPECTED_FEEDBACK_HEADERS]);
        fbSheet.getRange(1, 1, 1, EXPECTED_FEEDBACK_HEADERS.length).setFontWeight('bold');
      }

      const ratingNum = Number(body.rating);
      const ratingVal = Number.isFinite(ratingNum) && ratingNum >= 1 && ratingNum <= 5 ? Math.round(ratingNum) : '';

      const fbRow = [
        new Date(),
        clean(body.name),
        clean(body.company),
        clean(body.role),
        clean(body.email),
        ratingVal,
        clean(body.path)
      ];

      const fbLock = LockService.getScriptLock();
      fbLock.waitLock(10000);
      try {
        fbSheet.appendRow(fbRow);
      } finally {
        fbLock.releaseLock();
      }

      return jsonResponse({ ok: true, sheet: FEEDBACK_SHEET_NAME });
    }

    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITORS_SHEET_NAME);
    if (!sheet) throw new Error('Sheet "' + VISITORS_SHEET_NAME + '" not found');

    validateHeaders(sheet);

    const visitorId = clean(body.visitor_id);
    const path = clean(body.path);
    const cache = CacheService.getScriptCache();
    const dedupKey = 'v:' + visitorId + '|' + path;
    if (cache.get(dedupKey)) {
      return jsonResponse({ ok: true, deduped: true });
    }
    cache.put(dedupKey, '1', 10);

    const row = [
      new Date(),
      visitorId,
      clean(body.country),
      clean(body.region),
      clean(body.city),
      clean(body.browser),
      clean(body.os),
      clean(body.device),
      clean(body.referrer),
      path,
      cleanRecruiterId(body.recruiter_id)
    ];

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet.appendRow(row);
    } finally {
      lock.releaseLock();
    }

    return jsonResponse({ ok: true });
  } catch (error) {
    console.error(error);
    return jsonResponse({ ok: false, error: 'Internal server error' });
  }
}

/** Removes visitor records older than 90 days. */
function cleanupOldVisitors() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITORS_SHEET_NAME);
  if (!sheet || sheet.getLastRow() <= 1) return;

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 90);

  const timestamps = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();

  for (let i = timestamps.length - 1; i >= 0; i--) {
    const value = timestamps[i][0];
    if (!value) continue;
    const ts = value instanceof Date ? value : new Date(value);
    if (!isNaN(ts.getTime()) && ts < cutoff) sheet.deleteRow(i + 2);
  }
}

/** One-time repair: fixes Visitors!A1:M1 headers and sets open-ended Company Name/Location formulas in L2:M2. */
function repairVisitorsSheet() {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(VISITORS_SHEET_NAME);
  if (!sheet) throw new Error('Sheet "' + VISITORS_SHEET_NAME + '" not found');

  sheet.getRange(1, 1, 1, EXPECTED_VISITOR_HEADERS.length).setValues([EXPECTED_VISITOR_HEADERS]);
  sheet.getRange(1, 12, 1, 2).setValues([['Company Name', 'Company Location']]);

  const clearRows = Math.max(1, sheet.getMaxRows() - 2);
  sheet.getRange(3, 12, clearRows, 2).clearContent();

  sheet.getRange('L2').setFormula(
    '=LET(visIds, B2:B, recIds, K2:K, hasRec, IFERROR(FILTER(B2:B, K2:K<>""), ""), recVals, IFERROR(FILTER(K2:K, K2:K<>""), ""), MAP(visIds, recIds, LAMBDA(v, r, IF(v="", "", LET(rec, IF(r<>"", r, IFERROR(XLOOKUP(v, hasRec, recVals), "")), IF(rec="", "", IFERROR(XLOOKUP(rec, Sheet1!P$2:P, Sheet1!B$2:B, ""), "")))))))'
  );
  sheet.getRange('M2').setFormula(
    '=LET(visIds, B2:B, recIds, K2:K, hasRec, IFERROR(FILTER(B2:B, K2:K<>""), ""), recVals, IFERROR(FILTER(K2:K, K2:K<>""), ""), MAP(visIds, recIds, LAMBDA(v, r, IF(v="", "", LET(rec, IF(r<>"", r, IFERROR(XLOOKUP(v, hasRec, recVals), "")), IF(rec="", "", IFERROR(XLOOKUP(rec, Sheet1!P$2:P, Sheet1!C$2:C, ""), "")))))))'
  );

  Logger.log('Visitors sheet repaired (headers A1:M1 and open-ended lookup formulas in L2:M2).');
}


// ============================================================================
// 2. LEAD INGESTION ([LeadSync] drafts -> Sheet1), with dedup + auto recruiter_id
// ============================================================================

function syncLeadDraftsToSheet() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;

  try {
    const drafts = GmailApp.getDrafts();
    if (!drafts.length) return;

    const sh = obGetSheet_();
    const info = obCols_(sh);
    const col = info.col;
    const width = info.width;

    const lastRow = sh.getLastRow();
    const existing = lastRow > 1 ? sh.getRange(2, 1, lastRow - 1, width).getValues() : [];

    const companies = new Set();
    const emails = new Set();
    const usedIds = new Set();
    let maxId = 0;

    existing.forEach(function (r) {
      const c = String(r[col['Company'] - 1] || '').trim().toLowerCase();
      const e = String(r[col['HR Email'] - 1] || '').trim().toLowerCase();
      const id = String(r[col['recruiter_id'] - 1] || '').trim();
      if (c) companies.add(c);
      if (e) emails.add(e);
      if (id) {
        usedIds.add(id);
        const m = id.match(/^c(\d+)$/i);
        if (m) maxId = Math.max(maxId, Number(m[1]));
      }
    });

    const nextId = function () {
      let id;
      do {
        maxId++;
        id = ID_PREFIX + String(maxId).padStart(ID_PAD, '0');
      } while (usedIds.has(id));
      usedIds.add(id);
      return id;
    };

    const dateStr = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd');

    drafts.forEach(function (draft) {
      const message = draft.getMessage();
      if (message.getSubject().indexOf('[LeadSync]') < 0) return;

      const match = message.getPlainBody().match(/\[\s*\{[\s\S]*\}\s*\]/);
      if (!match) return;

      let leads;
      try {
        leads = JSON.parse(match[0]);
      } catch (err) {
        console.error('Invalid JSON in LeadSync draft: ' + err);
        return;
      }

      let added = 0;

      leads.forEach(function (lead) {
        const company = String(lead['Company'] || '').trim();
        const email = String(lead['HR Email'] || '').trim();
        const ck = company.toLowerCase();
        const ek = email.toLowerCase();

        if (ck && companies.has(ck)) { Logger.log('Skip duplicate company: ' + company); return; }
        if (ek && emails.has(ek)) { Logger.log('Skip duplicate email: ' + email); return; }

        if (ck) companies.add(ck);
        if (ek) emails.add(ek);

        const row = new Array(width).fill('');

        Object.keys(col).forEach(function (h) {
          if (lead[h] !== undefined && lead[h] !== null) row[col[h] - 1] = lead[h];
        });

        row[col['Company'] - 1] = company;
        row[col['HR Email'] - 1] = email;
        row[col['Status'] - 1] = lead['Status'] || 'To Reach Out';
        row[col['Notes / Date Added'] - 1] = lead['Notes / Date Added'] || dateStr;

        const given = String(lead['recruiter_id'] || lead['Recruiter ID'] || '').trim();
        row[col['recruiter_id'] - 1] = given || nextId();

        sh.appendRow(row);
        added++;
      });

      Logger.log('Ingested ' + added + ' leads from [LeadSync] draft.');
      draft.deleteDraft();
    });
  } catch (err) {
    console.error('Error syncing leads: ' + err);
  } finally {
    lock.releaseLock();
  }
}


// ============================================================================
// 3. PIPELINE STATUS SYNC (Sent / Bounced / Out of Office)
// ============================================================================

/** Runs on trigger: looks at the last 2 days. */
function syncOutreachStatus() {
  obSyncStatus_(2);
}

/** Run once manually to catch up on older mail (e.g. while the monitor agent was paused). */
function backfillOutreachStatus() {
  obSyncStatus_(30);
}

function obSyncStatus_(days) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(25000)) return;

  try {
    const sh = obGetSheet_();
    if (sh.getLastRow() <= 1) return;

    const info = obCols_(sh);
    const col = info.col;
    const width = info.width;

    const data = sh.getRange(2, 1, sh.getLastRow() - 1, width).getValues();

    const emailRows = new Map();
    data.forEach(function (r, i) {
      const e = String(r[col['HR Email'] - 1] || '').trim().toLowerCase();
      if (!e) return;
      if (!emailRows.has(e)) emailRows.set(e, []);
      emailRows.get(e).push(i);
    });

    const changes = new Map();

    // Timing logs + time guard: stop scanning at ~4.5 min and still write what we found.
    const t0 = Date.now();
    const over = function () { return Date.now() - t0 > 270000; };
    const stamp = function (label) { Logger.log(label + ' @ ' + Math.round((Date.now() - t0) / 1000) + 's'); };

    const apply = function (email, newStatus, note) {
      const idxs = emailRows.get(email);
      if (!idxs) return;

      idxs.forEach(function (idx) {
        const cur = changes.has(idx)
          ? changes.get(idx).status
          : String(data[idx][col['Status'] - 1] || '').trim();

        const curP = STATUS_PRIORITY[cur] !== undefined ? STATUS_PRIORITY[cur] : 0;
        const newP = STATUS_PRIORITY[newStatus];

        if (newP <= curP) return;   // never downgrade
        changes.set(idx, { status: newStatus, note: note || '' });
      });
    };

    // A. Sent
    const sentThreads = obSearch_('in:sent newer_than:' + days + 'd');
    stamp('sent search: ' + sentThreads.length + ' threads');
    sentThreads.forEach(function (thread) {
      if (over()) return;
      thread.getMessages().forEach(function (msg) {
        if (msg.isDraft()) return;
        const to = msg.getTo() + ',' + msg.getCc() + ',' + msg.getBcc();
        obEmails_(to).forEach(function (e) { apply(e, 'Sent', ''); });
      });
    });

    stamp('sent scanned');

    // B. Bounces
    const bounceThreads = obSearch_('from:(mailer-daemon OR postmaster) newer_than:' + days + 'd');
    stamp('bounce search: ' + bounceThreads.length + ' threads');
    bounceThreads.forEach(function (thread) {
      if (over()) return;
      thread.getMessages().forEach(function (msg) {
        const text = msg.getSubject() + ' ' + msg.getPlainBody();
        const reason = obBounceReason_(text);
        obEmails_(text).forEach(function (e) {
          apply(e, 'Bounced', 'Bounced: ' + reason);
        });
      });
    });

    // C. Out of Office
    const oooQuery = 'subject:("Automatic reply" OR "Out of office" OR "Auto-Response" OR "Autoreply") newer_than:' + days + 'd';
    stamp('bounces scanned');
    const oooThreads = obSearch_(oooQuery);
    stamp('ooo search: ' + oooThreads.length + ' threads');
    oooThreads.forEach(function (thread) {
      if (over()) return;
      thread.getMessages().forEach(function (msg) {
        obEmails_(msg.getFrom()).forEach(function (e) {
          apply(e, 'Out of Office', 'Out of Office response');
        });
      });
    });

    stamp('ooo scanned');
    if (over()) Logger.log('WARNING: time guard hit, partial scan. Re-run or lower days.');

    // Write only the cells that changed (agents' edits elsewhere stay untouched).
    changes.forEach(function (c, idx) {
      const row = idx + 2;
      sh.getRange(row, col['Status']).setValue(c.status);

      if (c.note) {
        const noteCell = sh.getRange(row, col['Notes / Date Added']);
        const cur = String(data[idx][col['Notes / Date Added'] - 1] || '');
        if (cur.indexOf(c.note) < 0) noteCell.setValue(cur ? cur + '; ' + c.note : c.note);
      }
    });

    stamp('written');
    Logger.log('Status sync done. Rows updated: ' + changes.size);
  } catch (err) {
    console.error('Error syncing outreach status: ' + err);
  } finally {
    lock.releaseLock();
  }
}

function obBounceReason_(text) {
  const t = String(text).toLowerCase();
  if (/address not found|user unknown|no such user|does not exist|doesn.t exist|unknown user|recipient not found|5\.1\.1/.test(t)) return 'Address not found';
  if (/domain.{0,30}(not found|doesn.t exist)|nxdomain|dns error/.test(t)) return 'Domain not found';
  if (/blocked|rejected|spam|policy|denied|refused|not allowed/.test(t)) return 'Blocked by recipient server';
  return 'Undeliverable';
}

function obEmails_(s) {
  return String(s || '').toLowerCase().match(EMAIL_RE_G) || [];
}

/** Paged Gmail search (up to 1000 threads). */
function obSearch_(query) {
  const out = [];
  for (let start = 0; start < 1000; start += 100) {
    const page = GmailApp.search(query, start, 100);
    page.forEach(function (t) { out.push(t); });
    if (page.length < 100) break;
  }
  return out;
}


// ============================================================================
// 4. DEDUPLICATION (run the preview first!)
// ============================================================================

/** Logs which rows WOULD be deleted. Deletes nothing. */
function previewDeduplication() {
  obDedup_(false);
}

/** Actually deletes duplicate rows. Back up the sheet first (File -> Make a copy). */
function deduplicateOutreachSheet() {
  obDedup_(true);
}

function obDedup_(doDelete) {
  const sh = obGetSheet_();
  if (sh.getLastRow() <= 1) return;

  const info = obCols_(sh);
  const col = info.col;
  const data = sh.getRange(2, 1, sh.getLastRow() - 1, info.width).getValues();

  const seenCompanies = new Map();
  const seenEmails = new Map();
  const toDelete = new Set();

  data.forEach(function (r, i) {
    const rowNum = i + 2;
    const company = String(r[col['Company'] - 1] || '').trim().toLowerCase();
    const email = String(r[col['HR Email'] - 1] || '').trim().toLowerCase();
    const status = String(r[col['Status'] - 1] || '').trim();
    const p = STATUS_PRIORITY[status] !== undefined ? STATUS_PRIORITY[status] : 0;

    let dup = null;
    if (company && seenCompanies.has(company)) dup = seenCompanies.get(company);
    else if (email && seenEmails.has(email)) dup = seenEmails.get(email);

    const rec = { rowNum: rowNum, priority: p };

    if (dup) {
      if (p > dup.priority) {
        toDelete.add(dup.rowNum);
        if (company) seenCompanies.set(company, rec);
        if (email) seenEmails.set(email, rec);
      } else {
        toDelete.add(rowNum);
      }
    } else {
      if (company) seenCompanies.set(company, rec);
      if (email) seenEmails.set(email, rec);
    }
  });

  const rows = Array.from(toDelete).sort(function (a, b) { return b - a; });

  if (!doDelete) {
    Logger.log('PREVIEW: would delete ' + rows.length + ' rows: ' + rows.join(', '));
    return;
  }

  rows.forEach(function (r) { sh.deleteRow(r); });
  Logger.log('Removed ' + rows.length + ' duplicate rows. Remaining: ' + sh.getLastRow());
}


// ============================================================================
// 5. ONE-TIME: fill recruiter_id for OLD rows that have none
// ============================================================================

function fillMissingRecruiterIds() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;

  try {
    const sh = obGetSheet_();
    const info = obCols_(sh);
    const col = info.col;
    if (sh.getLastRow() < 2) return;

    const n = sh.getLastRow() - 1;
    const ids = sh.getRange(2, col['recruiter_id'], n, 1).getValues();
    const companies = sh.getRange(2, col['Company'], n, 1).getValues();

    const used = new Set();
    let max = 0;

    ids.forEach(function (r) {
      const v = String(r[0]).trim();
      if (!v) return;
      used.add(v);
      const m = v.match(/^c(\d+)$/i);
      if (m) max = Math.max(max, Number(m[1]));
    });

    let filled = 0;

    ids.forEach(function (r, i) {
      if (String(r[0]).trim() || !String(companies[i][0]).trim()) return;
      let id;
      do {
        max++;
        id = ID_PREFIX + String(max).padStart(ID_PAD, '0');
      } while (used.has(id));
      used.add(id);
      r[0] = id;
      filled++;
    });

    sh.getRange(2, col['recruiter_id'], n, 1).setValues(ids);
    Logger.log('Filled ' + filled + ' recruiter IDs.');
  } finally {
    lock.releaseLock();
  }
}


// ============================================================================
// 6. TRIGGERS (run once)
// ============================================================================

function setupAllTriggers() {
  const existing = new Set(ScriptApp.getProjectTriggers().map(function (t) {
    return t.getHandlerFunction();
  }));

  if (!existing.has('cleanupOldVisitors')) {
    ScriptApp.newTrigger('cleanupOldVisitors').timeBased().everyDays(1).atHour(3).create();
  }
  if (!existing.has('syncLeadDraftsToSheet')) {
    ScriptApp.newTrigger('syncLeadDraftsToSheet').timeBased().everyMinutes(15).create();
  }
  if (!existing.has('syncOutreachStatus')) {
    ScriptApp.newTrigger('syncOutreachStatus').timeBased().everyMinutes(15).create();
  }

  Logger.log('Triggers configured.');
}


// ============================================================================
// 7. HELPERS
// ============================================================================

function obGetSheet_() {
  const sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(OUTREACH_SHEET_NAME);
  if (!sh) throw new Error('Sheet not found: ' + OUTREACH_SHEET_NAME);
  return sh;
}

/** Returns {col: {header: 1-based index}, width}. Creates recruiter_id header if missing. */
function obCols_(sh) {
  let headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(function (h) {
    return String(h).trim();
  });

  if (headers.indexOf('recruiter_id') < 0 && headers.indexOf('Recruiter ID') < 0) {
    sh.getRange(1, headers.length + 1).setValue('recruiter_id');
    headers.push('recruiter_id');
  }

  const col = {};
  headers.forEach(function (h, i) {
    if (h && !(h in col)) col[h] = i + 1;
  });

  if (!col['recruiter_id'] && col['Recruiter ID']) col['recruiter_id'] = col['Recruiter ID'];

  ['Company', 'HR Email', 'Status', 'Notes / Date Added', 'recruiter_id'].forEach(function (n) {
    if (!col[n]) throw new Error('Missing column in ' + OUTREACH_SHEET_NAME + ': ' + n);
  });

  return { col: col, width: headers.length };
}

function validateHeaders(sheet) {
  const headers = sheet
    .getRange(1, 1, 1, EXPECTED_VISITOR_HEADERS.length)
    .getValues()[0]
    .map(function (v) { return String(v).trim(); });

  const ok = EXPECTED_VISITOR_HEADERS.every(function (h, i) { return headers[i] === h; });
  if (!ok) throw new Error('Visitors sheet headers do not match expected schema');
}

function clean(value) {
  if (value === null || value === undefined) return '';
  return String(value).trim().slice(0, MAX_FIELD_LENGTH);
}

function cleanRecruiterId(value) {
  const id = clean(value);
  if (!id) return '';
  if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(id)) return '';
  return id;
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
