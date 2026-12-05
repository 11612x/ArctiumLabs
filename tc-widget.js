// Scriptable (iOS) widget. Paste into the Scriptable app.
// Not loaded by the website.

const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4d2FobmFja3dleW96aHJhZ2xpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2NjA5MTMsImV4cCI6MjA5NDIzNjkxM30.FQEt55o70i1ogRc52rI05rMbfAGzvI_RT_7B0HT-EeA'
const ENDPOINT = 'https://hxwahnackweyozhragli.supabase.co/rest/v1/widget_tc?select=*'

const ROWS = [
  { label: 'VLCC', prefix: 'TC-VLCC' },
  { label: 'SUEZ', prefix: 'TC-SUEZ' },
  { label: 'AFRA', prefix: 'TC-AFRA' },
  { label: 'LR1', prefix: 'TC-LR1' },
  { label: 'MR2', prefix: 'TC-MR' }
]
const TENORS = ['1Y', '2Y', '3Y', '5Y']

const BG = '#0d0f0e'
const TITLE = '#e4ece8'
const MUTED = '#a8b8a8'
const UP = '#78b8a8'
const DOWN = '#b87878'

const LABEL_W = 46
const VALUE_W = 62

function baseWidget() {
  const widget = new ListWidget()
  widget.backgroundColor = new Color(BG)
  widget.setPadding(8, 10, 6, 10)
  const next = new Date()
  next.setHours(next.getHours() + 6)
  widget.refreshAfterDate = next
  return widget
}

async function fetchRows() {
  const req = new Request(ENDPOINT)
  req.headers = {
    apikey: ANON_KEY,
    Authorization: 'Bearer ' + ANON_KEY
  }
  const body = await req.loadJSON()
  const status = req.response && req.response.statusCode
  if (status && status >= 400) throw new Error('http ' + status)
  if (!Array.isArray(body)) throw new Error('bad body')
  return body
}

function indexByCode(rows) {
  const map = {}
  for (const row of rows) {
    if (row && row.code) map[String(row.code).toUpperCase()] = row
  }
  return map
}

function num(value) {
  if (value == null || value === '') return NaN
  return parseFloat(value)
}

function formatK(latest) {
  const n = num(latest)
  if (!isFinite(n)) return null
  return (n / 1000).toFixed(1)
}

function valueColor(latest, prev) {
  const a = num(latest)
  const b = num(prev)
  if (!isFinite(a) || !isFinite(b)) return MUTED
  if (a > b) return UP
  if (a < b) return DOWN
  return MUTED
}

function latestPrintDate(rows) {
  let best = ''
  for (const row of rows) {
    const date = row && row.print_date ? String(row.print_date) : ''
    if (date > best) best = date
  }
  return best
}

function addCell(stack, text, color, width, size, align) {
  const box = stack.addStack()
  box.size = new Size(width, 13)
  box.layoutHorizontally()
  box.centerAlignContent()
  if (align !== 'left') box.addSpacer()
  const label = box.addText(text)
  label.font = new Font('Menlo', size)
  label.textColor = new Color(color)
  label.lineLimit = 1
  if (align === 'left') box.addSpacer()
}

function buildTable(rows) {
  const widget = baseWidget()
  const byCode = indexByCode(rows)

  const title = widget.addText('TC RATES $K/DAY')
  title.font = new Font('Menlo', 11)
  title.textColor = new Color(TITLE)
  title.lineLimit = 1

  widget.addSpacer(2)

  const header = widget.addStack()
  header.layoutHorizontally()
  addCell(header, '', MUTED, LABEL_W, 9, 'left')
  for (const tenor of TENORS) {
    addCell(header, tenor, MUTED, VALUE_W, 9, 'right')
  }

  for (const row of ROWS) {
    const line = widget.addStack()
    line.layoutHorizontally()
    addCell(line, row.label, MUTED, LABEL_W, 10, 'left')
    for (const tenor of TENORS) {
      const rec = byCode[`${row.prefix}-${tenor}`.toUpperCase()]
      const text = rec ? formatK(rec.latest) : null
      const color = rec && text != null ? valueColor(rec.latest, rec.prev) : MUTED
      addCell(line, text == null ? '–' : text, color, VALUE_W, 10, 'right')
    }
  }

  widget.addSpacer()

  const date = latestPrintDate(rows)
  if (date) {
    const foot = widget.addStack()
    foot.layoutHorizontally()
    foot.addSpacer()
    const stamp = foot.addText(date)
    stamp.font = new Font('Menlo', 8)
    stamp.textColor = new Color(MUTED)
    stamp.lineLimit = 1
  }

  return widget
}

function buildEmpty() {
  const widget = baseWidget()
  widget.addSpacer()
  const label = widget.addText('NO DATA')
  label.font = new Font('Menlo', 12)
  label.textColor = new Color(MUTED)
  label.centerAlignText()
  widget.addSpacer()
  return widget
}

async function main() {
  let widget
  try {
    widget = buildTable(await fetchRows())
  } catch (_) {
    widget = buildEmpty()
  }
  Script.setWidget(widget)
  if (!config.runsInWidget) await widget.presentMedium()
  Script.complete()
}

await main()
