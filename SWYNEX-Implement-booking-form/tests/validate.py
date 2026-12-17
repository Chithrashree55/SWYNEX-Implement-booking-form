"""Browser integration tests; run from any directory: python tests/validate.py."""
import csv, datetime as dt, functools, http.server, json, os, shutil, threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
EVIDENCE = ROOT / 'evidence' / 'browser'
EVIDENCE.mkdir(exist_ok=True)
DATA = json.loads((ROOT / 'data/services.json').read_text())
rows = []
console_errors = []
class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(QuietHandler, directory=str(ROOT)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_port}'
tomorrow = (dt.date.today()+dt.timedelta(days=1)).isoformat()
storage = 'homeease-demo-bookings-v2'

def setup(page, service=None):
    page.goto(URL+'/booking.html'+('?service='+service if service else ''))
    expect(page.locator('#confirm-button')).to_be_enabled()
def fill(page, service='SERVICE-0001', date=tomorrow, email='demo@example.com'):
    page.select_option('#service-select',service)
    row = next(r for r in DATA if r['service_id']==service)
    page.fill('#booking-date',date)
    page.select_option('#booking-time',row['available_slot'])
    page.fill('#customer-name','Demo Customer')
    page.fill('#customer-email',email)
def submit(page): page.locator('#confirm-button').click()
def records(page): return page.evaluate(f"JSON.parse(localStorage.getItem('{storage}') || '[]')")
def snap(page, file):
    page.screenshot(path=str(EVIDENCE/file), full_page=True, animations='disabled')
def case(browser, id, name, expected, fn, width=1440, height=1000):
    ctx=browser.new_context(viewport={'width':width,'height':height}, device_scale_factor=1)
    p=ctx.new_page(); errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    evidence=f'{id}.png'
    try:
        observed=fn(p)
        assert not errors, errors
        result='PASS'
    except Exception as e:
        observed=f'{type(e).__name__}: {e}'; result='FAIL'
    try: snap(p,evidence)
    except Exception as e: evidence=f'Screenshot unavailable: {e}'
    rows.append([id,name,expected,observed,result,evidence])
    print(id,result,observed,flush=True)
    ctx.close()

def normal(p):
    setup(p); fill(p); submit(p)
    expect(p.locator('#success-panel')).to_be_visible()
    msg=p.locator('#success-message').inner_text()
    rec=records(p); assert len(rec)==1 and rec[0]['serviceId']=='SERVICE-0001' and rec[0]['time']=='11:00'
    assert rec[0]['duration']==84 and rec[0]['price']==306
    assert 'demo@example.com' not in json.dumps(rec) and 'Demo Customer' not in json.dumps(rec)
    return msg+'; one local record; contact values not stored.'
def empty(p):
    setup(p);submit(p)
    errors=p.locator('.field .field-error').all_text_contents()
    assert len(errors)==5 and all(errors)
    expect(p.locator('#service-select')).to_be_focused()
    expect(p.locator('#success-panel')).to_be_hidden()
    assert not records(p)
    return ' | '.join(errors)+'; no booking.'
def invalid_email(p):
    setup(p);fill(p,email='not-an-email');submit(p)
    expect(p.locator('#email-error')).to_contain_text('Enter a valid email')
    assert not records(p)
    return p.locator('#email-error').inner_text()+' No booking.'
def past(p):
    setup(p);fill(p,date=(dt.date.today()-dt.timedelta(days=1)).isoformat());submit(p)
    expect(p.locator('#date-error')).to_have_text('Choose today or a future date.')
    assert not records(p)
    return p.locator('#date-error').inner_text()+' No booking.'
def slot(p):
    setup(p);fill(p)
    p.evaluate("document.querySelector('#booking-time').add(new Option('09:00','09:00'));document.querySelector('#booking-time').value='09:00'")
    submit(p);expect(p.locator('#time-error')).to_have_text('Choose the available slot: 11:00.')
    assert not records(p)
    return p.locator('#time-error').inner_text()+' Tampered slot rejected.'
def all_data(p):
    setup(p)
    assert p.locator('#service-select option').count()==25
    for row in DATA:
        p.select_option('#service-select',row['service_id'])
        expect(p.locator('#summary-id')).to_have_text(row['service_id'])
        expect(p.locator('#summary-name')).to_have_text(row['name'])
        expect(p.locator('#summary-duration')).to_have_text(f"{row['duration_min']} minutes")
        expect(p.locator('#summary-price')).to_have_text('₹'+str(row['price']))
        assert p.locator('#booking-time option').count()==2
        assert p.locator('#booking-time option').nth(1).get_attribute('value')==row['available_slot']
    p.select_option('#service-select','SERVICE-0001');p.select_option('#booking-time','11:00')
    p.select_option('#service-select','SERVICE-0004')
    assert p.locator('#booking-time').input_value()==''
    return 'All 24 IDs, names, prices, durations and slots match JSON; switching service clears prior slot.'
def duplicate(p):
    setup(p);fill(p);submit(p);expect(p.locator('#success-panel')).to_be_visible()
    setup(p);fill(p);submit(p)
    expect(p.locator('#form-message')).to_contain_text('already booked')
    assert len(records(p))==1
    return p.locator('#form-message').inner_text()+' Count remains 1.'
def mobile(p):
    setup(p);fill(p)
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    boxes=[p.locator(s).bounding_box() for s in ['#booking-form','.summary-card']]
    assert boxes[1]['y']>=boxes[0]['y']+boxes[0]['height']
    return '390px: no horizontal overflow; form and summary stack; all fields visible in full-page capture.'
def catalog(p):
    p.goto(URL+'/services.html');expect(p.locator('.service-card')).to_have_count(24)
    p.fill('#service-search','SERVICE-0024');expect(p.locator('.service-card')).to_have_count(1)
    p.locator('.service-card a').click();expect(p.locator('#service-select')).to_have_value('SERVICE-0024')
    expect(p.locator('#summary-price')).to_have_text('₹207')
    return '24 catalog cards; ID search returned one; Book now preselected SERVICE-0024 at ₹207.'
def history(p):
    setup(p);fill(p);submit(p);p.locator('#success-panel a').first.click()
    expect(p.locator('.booking-card')).to_have_count(1)
    expect(p.locator('.booking-card')).to_contain_text('SERVICE-0001')
    p.reload();expect(p.locator('.booking-card')).to_have_count(1)
    p.get_by_role('button',name='Cancel',exact=False).first.click()
    p.locator('#confirm-cancel').click()
    expect(p.locator('.status')).to_have_text('Cancelled')
    assert records(p)[0]['status']=='cancelled'
    return 'Booking persisted after reload; cancellation changed status to Cancelled.'
def future_limit(p):
    setup(p);fill(p,date=(dt.date.today()+dt.timedelta(days=91)).isoformat());submit(p)
    expect(p.locator('#date-error')).to_have_text('Choose a date within the next 90 days.')
    assert not records(p)
    return p.locator('#date-error').inner_text()+' No booking.'
def load_failure(p):
    p.route('**/data/services.json',lambda route:route.fulfill(status=404,body='missing'))
    p.goto(URL+'/booking.html')
    expect(p.locator('#form-message')).to_contain_text('Unable to load')
    expect(p.locator('#confirm-button')).to_be_disabled()
    return 'Data request failed; actionable error shown and submission disabled.'
def layouts(p):
    for width in [320,390,768,1440]:
        p.set_viewport_size({'width':width,'height':900})
        for path,selector,count in [('index.html','.service-card',3),('services.html','.service-card',24),('booking.html','#booking-form',1),('bookings.html','.empty',1)]:
            p.goto(URL+'/'+path)
            expect(p.locator(selector)).to_have_count(count)
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), (path,width)
    p.goto(URL+'/booking.html');expect(p.locator('#confirm-button')).to_be_enabled()
    return '16/16 page-width combinations have no horizontal overflow (320, 390, 768, 1440 px).'
def repair(p):
    setup(p);submit(p);fill(p);expect(p.locator('#form-message')).to_be_empty()
    assert all(not v for v in p.locator('.field .field-error').all_text_contents())
    submit(p);expect(p.locator('#success-panel')).to_be_visible()
    return 'All field errors clear after correction; repaired form confirms successfully.'

with sync_playwright() as pw:
    exe=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium')
    browser=pw.chromium.launch(executable_path=exe,headless=True,args=['--no-sandbox'] if exe else [])
    print('Chromium',browser.version,'| local date',dt.date.today())
    tests=[
      ('T01','Normal input','Confirm booking; correct record; no contact storage',normal),
      ('T02','Missing or empty input','Five actionable errors and focus; no booking',empty),
      ('T03','Constraint violation: invalid email','Email error; no booking',invalid_email),
      ('T04','Past date','Past date rejected',past),
      ('T05','Unavailable slot injected in DOM','Slot different from dataset rejected',slot),
      ('T06','All supplied records and slot reset','24 exact mappings; stale slot cleared',all_data),
      ('T07','Duplicate booking','Duplicate blocked; one stored record',duplicate),
      ('T08','Mobile viewport','390px one-column form; no overflow',mobile,390,844),
      ('T09','Catalog to booking','Search and preselect supplied ID',catalog),
      ('T10','History and cancellation','Persist and cancel local booking',history),
      ('T11','Date outside 90-day window','Future limit enforced',future_limit),
      ('T12','Catalog load failure','Clear error and disabled submit',load_failure),
      ('T13','Responsive smoke test','No overflow on 4 pages × 4 widths',layouts),
      ('T14','Correct invalid form','Errors clear and success after correction',repair),
    ]
    version=browser.version
    for args in tests:case(browser,*args)
    browser.close()
server.shutdown()
with (EVIDENCE/'validation-results.csv').open('w',newline='',encoding='utf-8') as f:
    writer=csv.writer(f);writer.writerow(['test_id','test_case','expected','observed','pass_fail','evidence']);writer.writerows(rows)
passed=sum(r[4]=='PASS' for r in rows)
log=f'Chromium {version}; browser integration tests completed {dt.date.today()}\n{passed}/{len(rows)} passed\n'+'\n'.join(f'{r[0]} {r[4]} | {r[3]} | Evidence: {r[5]}' for r in rows)+'\n'
(EVIDENCE/'test-log.txt').write_text(log,encoding='utf-8')
print(f'{passed}/{len(rows)} passed')
raise SystemExit(0 if passed==len(rows) else 1)
