import test from 'node:test';
import assert from 'node:assert/strict';
import { mountChordEditor } from '../web/js/chord-editor.js';

class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.listeners = {}; this.style = {}; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  addEventListener(name, fn) { (this.listeners[name] ||= []).push(fn); }
  dispatchEvent(event) { for (const fn of this.listeners[event.type] || []) fn(event); }
  focus() { this.focused = true; }
  setRangeText(value, start, end) { this.value = this.value.slice(0, start) + value + this.value.slice(end); }
  setSelectionRange(start, end) { this.selectionStart = start; this.selectionEnd = end; }
}

test('editor destaca acordes enquanto preserva a edição e oferece ações', async () => {
  const previous = globalThis.document;
  const pre = new Element('pre');
  const input = new Element('textarea');
  const save = new Element('button');
  const exit = new Element('button');
  const brackets = new Element('button');
  const mirror = { querySelector: () => pre };
  const elements = { textarea: input, '.chord-editor-mirror': mirror, '[data-save]': save, '[data-exit]': exit, '[data-brackets]': brackets };
  const container = { querySelector: (selector) => elements[selector] };
  globalThis.document = {
    createElement: (tag) => new Element(tag),
    createTextNode: (text) => ({ textContent: text }),
  };
  try {
    let saved;
    let exited = false;
    mountChordEditor(container, 'Texto', { onSave: (value) => { saved = value; }, onExit: () => { exited = true; } });
    input.value = '[C]Texto';
    input.dispatchEvent(new Event('input'));
    assert.equal(pre.children.find((child) => child.tag === 'strong').textContent, '[C]');
    input.setSelectionRange(3, 3);
    brackets.onclick();
    assert.equal(input.value, '[C][]Texto');
    await save.onclick();
    exit.onclick();
    assert.equal(saved, '[C][]Texto');
    assert.equal(exited, true);
  } finally {
    globalThis.document = previous;
  }
});
