// Extracted from guanmo-ai/ui-moments gallery/astryx/src/demo.jsx (MIT).
import {useRef, useState} from 'react';
import {BottomSheet} from '@astryxdesign/core/BottomSheet';
import {Button} from '@astryxdesign/core/Button';
import {CommandPalette, CommandPaletteInput} from '@astryxdesign/core/CommandPalette';
import {DateRangeInput} from '@astryxdesign/core/DateRangeInput';
import {createStaticSource} from '@astryxdesign/core/Typeahead';

export function DateRangeDemo() {
  const [value, setValue] = useState(null);
  return <div className="date-range">
    <DateRangeInput label="Date range" value={value} onChange={setValue}
      placeholder="Select a date range" width="100%" size="sm" numberOfMonths={1} weekStartsOn="mon" />
  </div>;
}

export function BottomSheetDemo() {
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const trigger = useRef(null);
  return <>
    <Button ref={trigger} label="Open bottom sheet" size="sm" onClick={() => setOpen(true)} />
    <output>{saved && 'Preferences applied'}</output>
    <BottomSheet label="Demo preferences" isOpen={open} onOpenChange={setOpen} finalFocusRef={trigger}
      height="min(205px, calc(100dvh - 12px))" padding={1.5}>
      <div className="sheet-content">
        <strong>Demo preferences</strong>
        <Button label="Apply" size="sm" onClick={() => { setSaved(true); setOpen(false); }} />
      </div>
    </BottomSheet>
  </>;
}

export const commands = [
  {id: 'preview', label: 'Preview design'},
  {id: 'find', label: 'Find a component'},
  {id: 'settings', label: 'Open settings'},
];
const commandSource = createStaticSource(commands);

export function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState('');
  return <>
    <Button label="Open command palette" size="sm" onClick={() => setOpen(true)} />
    <output>{selected && `Selected: ${selected}`}</output>
    <CommandPalette label="Command palette" isOpen={open} onOpenChange={setOpen} searchSource={commandSource}
      width="min(420px, calc(100vw - 12px))" maxHeight="calc(100dvh - 12px)" footer={<></>}
      input={<CommandPaletteInput label="Search commands" placeholder="Search commands" />}
      onValueChange={id => {
        setSelected(commands.find(command => command.id === id)?.label ?? '');
        setOpen(false);
      }} />
  </>;
}

export const demos = new Map([
  ['date-range', DateRangeDemo],
  ['bottom-sheet', BottomSheetDemo],
  ['command-palette', CommandPaletteDemo],
]);
