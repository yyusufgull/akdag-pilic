const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'navigation.js'), 'utf8');

function setup(reduced = false, historyBlocked = false) {
  const handlers = {}, frames = new Map(), classes = new Set();
  let nextFrame = 0, focused = false;
  const classList = {
    add: name => classes.add(name),
    remove: name => classes.delete(name)
  };
  const root = { clientHeight: 800, scrollHeight: 6000, scrollTop: 0, classList };
  const stepButton = {
    disabled: false,
    addEventListener: (name, fn) => { handlers['step:' + name] = fn; }
  };
  const target = {
    offsetTop: 2500, offsetParent: null, classList,
    closest: () => null, hasAttribute: () => false, setAttribute: () => {},
    focus: () => { focused = true; }
  };
  const link = { getAttribute: () => '#urunler', hasAttribute: () => false };
  const location = { hash: '' };
  const context = {
    document: {
      documentElement: root, scrollingElement: root,
      getElementById: id => id === 'siteNav' ? { offsetHeight: 70 } :
        id === 'urunler' ? target : id === 'scrollStep' ? stepButton : null,
      addEventListener: (name, fn) => { handlers['document:' + name] = fn; }
    },
    window: { addEventListener: (name, fn) => { handlers[name] = fn; } },
    location,
    history: { pushState: (_, __, hash) => {
      if (historyBlocked) throw Error('Local history unavailable');
      location.hash = hash;
    } },
    matchMedia: () => ({ matches: reduced }),
    requestAnimationFrame: fn => { frames.set(++nextFrame, fn); return nextFrame; },
    cancelAnimationFrame: id => frames.delete(id),
    setTimeout: () => 1, clearTimeout: () => {}
  };
  vm.runInNewContext(source, context);
  return {
    root, classes, location, stepButton, focused: () => focused,
    clickStep: () => handlers['step:click'](),
    scroll: () => handlers.scroll(),
    click: () => {
      let prevented = false;
      handlers['document:click']({
        target: { closest: () => link }, button: 0,
        preventDefault: () => { prevented = true; }
      });
      return prevented;
    },
    advance: time => {
      const pending = [...frames.values()];
      frames.clear();
      pending.forEach(fn => fn(time));
    },
    wheel: () => handlers.wheel()
  };
}

test('menü geçişi ara konumlardan geçer ve hedefe ulaşır', () => {
  const page = setup();
  assert.equal(page.click(), true);
  page.advance(0);
  page.advance(450);
  assert.ok(page.root.scrollTop > 0 && page.root.scrollTop < 2414);
  page.advance(2500);
  assert.equal(page.root.scrollTop, 2414);
  assert.equal(page.location.hash, '#urunler');
  assert.equal(page.focused(), true);
  assert.equal(page.classes.has('is-navigating'), false);
});

test('kullanıcı kaydırırsa geçiş durur', () => {
  const page = setup();
  page.click();
  page.advance(0);
  page.advance(300);
  const before = page.root.scrollTop;
  page.wheel();
  page.advance(2500);
  assert.equal(page.root.scrollTop, before);
});

test('yerel geçmiş engellense de hedefe ulaşır', () => {
  const page = setup(true, true);
  page.click();
  page.advance(0);
  page.advance(110);
  assert.ok(page.root.scrollTop > 0 && page.root.scrollTop < 2414);
  page.advance(250);
  assert.equal(page.root.scrollTop, 2414);
  assert.equal(page.focused(), true);
});

test('aşağı düğmesi her basışta bir kademe ilerler', () => {
  const page = setup();
  page.clickStep();
  page.advance(0);
  page.advance(300);
  assert.ok(page.root.scrollTop > 0 && page.root.scrollTop < 640);
  page.clickStep();
  page.advance(400);
  page.advance(2500);
  assert.equal(page.root.scrollTop, 1280);
});

test('sayfa sonunda düğme kapanır ve yukarı kaydırınca yeniden açılır', () => {
  const page = setup();
  page.root.scrollTop = 5200;
  page.scroll();
  assert.equal(page.stepButton.disabled, true);
  page.root.scrollTop = 1000;
  page.scroll();
  assert.equal(page.stepButton.disabled, false);
});
