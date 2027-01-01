"""Run with Python, Playwright and Chrome. Optionally pass the offline HTML path."""
from pathlib import Path
import sys

from playwright.sync_api import sync_playwright

source = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1] / 'index.html'
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chrome', headless=True)
    page = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.context.set_offline(True)
    page.add_init_script("""if (!localStorage.getItem('bubaci-cz-1'))
        localStorage.setItem('bubaci-cz-1',JSON.stringify({sound:false}))""")
    page.set_default_timeout(5000)
    page.goto(source.resolve().as_uri(), timeout=30000)
    page.locator('.schoolEntry').tap()
    page.locator('.penEntry').tap()
    assert page.locator('.penKeys button').count() == 10
    page.get_by_role('button', name='0', exact=True).tap()
    page.locator('.penPlay').tap()
    page.wait_for_function("document.querySelector('.penShow').getAttribute('visibility')==='visible'")
    page.wait_for_function("document.querySelector('.penShow').getAttribute('visibility')==='hidden'")
    assert page.locator('.penNext').is_disabled()
    session = page.context.new_cdp_session(page)

    def coordinates():
        return page.evaluate("""() => {
          const line=document.querySelector('.penGuide:not(.finished)')
          return Array.from({length:41},(_,i)=>{
            const p=line.getPointAtLength(line.getTotalLength()*i/40).matrixTransform(line.getScreenCTM())
            return {x:p.x,y:p.y}
          })
        }""")

    def touch(points):
        for i, p in enumerate(points):
            session.send('Input.dispatchTouchEvent', {
                'type': 'touchMove' if i else 'touchStart', 'touchPoints': [p]})
        session.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

    pts = coordinates()
    touch(pts[::-1])
    touch([pts[0], pts[20], pts[-1]])
    assert page.locator('.penNext').is_disabled()
    page.locator('.penAgain').tap()
    touch(pts[:21])
    assert page.locator('.penNext').is_disabled()
    page.set_viewport_size({'width': 844, 'height': 390})
    touch(coordinates()[20:])
    assert page.locator('.penNext').is_enabled()
    page.locator('.penNext').tap()
    assert page.locator('.penVoice').inner_text().strip() == '1'
    page.wait_for_timeout(400)
    page.locator('.penBack').tap()
    assert page.locator('.hasStar').count() == 1
    page.locator('.penTabs button').last.tap()
    assert page.locator('.penKeys button').count() == 42
    page.get_by_role('button', name='A', exact=True).tap()
    for i in range(3):
        pts = coordinates()
        page.mouse.move(**pts[0])
        page.mouse.down()
        for p in pts[1:]:
            page.mouse.move(**p)
        page.mouse.up()
        assert page.locator('.finished').count() == i+1
    assert page.locator('.penNext').is_enabled()
    print('PASS demo, reverse stroke, shortcut, real touch, rotation, resume, mouse, navigation')
    for w,h in [(320,568),(375,667),(390,844),(667,320),(844,390),(768,1024),(1024,768),(1366,800)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate("""() => {
          writing.start('CH')
          const rects = [...box.querySelectorAll('button,.penPaper')].map(e=>e.getBoundingClientRect())
          return rects.every((r,i) => r.width>=43 && r.height>=43 && r.left>=0 && r.right<=innerWidth &&
            r.top>=0 && r.bottom<=innerHeight && rects.slice(i+1).every(o =>
            r.right<=o.left || o.right<=r.left || r.top>=o.bottom || o.top>=r.bottom))
        }"""), (w,h)
    print('PASS eight phone, tablet and desktop layouts')
    page.set_viewport_size({'width':390,'height':844})
    print(page.evaluate("""() => {
      const check=(ok,name)=>{if(!ok)throw Error(name)}
      const all=[...'0123456789',...uniLetters]
      let count=0
      for(const c of all){
        writing.start(c)
        const svg=box.querySelector('.penPaper'),lines=svg.querySelectorAll('.penGuide')
        const send=(kind,p,id=33)=>svg.dispatchEvent(new PointerEvent('pointer'+kind,{
          bubbles:true, pointerId:id, clientX:p.x, clientY:p.y, pointerType:'pen'
        }))
        for(const [i,line] of lines.entries()){
          const len=line.getTotalLength(), samples=Math.ceil(len/6)
          check(len>25,c+' missing path')
          const coords=j=>line.getPointAtLength(len*j/samples).matrixTransform(svg.getScreenCTM())
          send('down',coords(0))
          send('down',coords(0),44)
          send('move',coords(samples),44)
          send('cancel',coords(0),44)
          send('cancel',coords(0))
          check(!line.classList.contains('finished'),c+' skipped')
          send('down',coords(0))
          for(let j=1;j<=samples;j++){
            const p=coords(j)
            send('move',{x:p.x+2*Math.sin(j),y:p.y+2*Math.cos(j)})
          }
          send('up',coords(samples))
          check(line.classList.contains('finished'),c+' stroke '+i)
          check(box.querySelector('.penNext').disabled===(i<lines.length-1),c+' gate')
          count++
        }
      }
      check(all.length===52 && Object.keys(notebook().writing).length===52,'stars')
      check(!Object.keys(notebook().alphabet||{}).length,'reading progress')
      return 'PASS '+all.length+' symbols, '+count+' strokes with jitter, accents, cancellation and second pointer'
    }"""))
    page.reload(timeout=30000)
    assert page.evaluate('Object.keys(notebook().writing).length===52')
    page.evaluate('subject(1)')
    page.locator('.penEntry').tap()
    assert page.locator('.hasStar').count() == 10
    page.locator('.penBack').tap()
    assert page.locator('dialog h2').inner_text() == 'Matematika'
    page.evaluate('subject(2)')
    page.locator('.penEntry').tap()
    assert page.locator('.hasStar').count() == 42
    assert not errors, errors[:3]
    print('PASS offline reload and saved stars')
    browser.close()
