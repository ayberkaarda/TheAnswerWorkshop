import {describe,it,expect} from 'vitest';
import {simulate,initialInputs,type Mode} from './simulation';
import {terms,categories} from './content';
import {deepDives} from './deepDives';
describe('educational experiments',()=>{
 it('grounds retrieved answers in edited hours',()=>{for(const hour of ['17:30','21:00'])expect(simulate('rag',{...initialInputs,hour},'en').at(-1)?.detail).toContain(hour)});
 it('does not claim a verified answer without context',()=>{expect(simulate('model',{...initialInputs,context:false},'en').at(-1)?.detail).toContain('cannot verify')});
 it('propagates tool failure without fabricating an answer',()=>{const steps=simulate('agent',{...initialInputs,toolError:true},'en');expect(steps.at(-1)?.detail).toContain('could not be verified');expect(steps.at(-1)?.detail).not.toContain('18:00')});
 it('makes hooks optional and parallelism explicit',()=>{const off=simulate('workflow',{...initialInputs,hook:false},'en');const on=simulate('workflow',{...initialInputs,parallel:true},'en');expect(on.length).toBe(off.length+1);expect(on.some(s=>s.title==='Parallel workflow')).toBe(true)});
 it('keeps semantic step structure across languages',()=>{for(const mode of ['model','rag','agent','mcp','workflow'] as Mode[])expect(simulate(mode,initialInputs,'tr').map(s=>s.node)).toEqual(simulate(mode,initialInputs,'en').map(s=>s.node))});
 it('validates malformed time input',()=>expect(simulate('rag',{...initialInputs,hour:'bad'},'en').at(-1)?.detail).toContain('18:00'));
});
describe('bilingual curriculum',()=>{
 it('provides substantive explanations for all concepts in both languages',()=>{for(const term of terms){const entry=deepDives[term.id];expect(entry).toBeDefined();for(const lang of ['tr','en'] as const){expect(entry.how[lang].split(/\s+/).length).toBeGreaterThan(40);expect(entry.practice[lang].split(/\s+/).length).toBeGreaterThan(40)}}});
 it('has unique identifiers and valid related concepts',()=>{const ids=terms.map(t=>t.id);expect(new Set(ids).size).toBe(ids.length);for(const t of terms){expect(categories[t.category]).toBeDefined();for(const id of t.related)expect(ids).toContain(id)}});
 it('fully populates both languages and sources for every term',()=>{expect(terms.length).toBe(32);for(const t of terms){for(const key of ['name','definition','analogy','example','technical','misconception'] as const){expect(t[key].tr.length).toBeGreaterThan(1);expect(t[key].en.length).toBeGreaterThan(1)}expect(t.sources[0].url).toMatch(/^https:\/\//)}});
});

