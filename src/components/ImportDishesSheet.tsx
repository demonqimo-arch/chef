import { useState } from 'react'
import { parseCsv } from '../lib/csv'
import { importDishes, type ImportDishRow } from '../lib/dataOps'
import { useDataStore } from '../store/DataStore'
import { Sheet } from './Sheet'

interface Props {
  open: boolean
  onClose: () => void
}

const TEMPLATE = `菜名,分类,备注\n番茄炒蛋,中式,家常菜\n冬瓜排骨汤,汤/中式,\n提拉米苏,甜品/西式,\n`

function parseRows(text: string): { rows: ImportDishRow[]; error: string | null } {
  const table = parseCsv(text)
  if (table.length === 0) return { rows: [], error: '没有解析到内容' }
  const [header, ...dataRows] = table
  const nameIdx = header.findIndex((h) => h.trim() === '菜名')
  const categoryIdx = header.findIndex((h) => h.trim() === '分类')
  const noteIdx = header.findIndex((h) => h.trim() === '备注')
  if (nameIdx === -1) {
    return { rows: [], error: '表头里没找到"菜名"这一列，检查一下格式' }
  }
  const rows: ImportDishRow[] = dataRows
    .map((r) => ({
      name: (r[nameIdx] ?? '').trim(),
      categories: categoryIdx === -1 ? [] : (r[categoryIdx] ?? '').split('/').map((c) => c.trim()).filter(Boolean),
      note: noteIdx === -1 ? undefined : (r[noteIdx] ?? '').trim() || undefined,
    }))
    .filter((r) => r.name)
  return { rows, error: null }
}

export function ImportDishesSheet({ open, onClose }: Props) {
  const { mutate } = useDataStore()
  const [text, setText] = useState('')
  const [result, setResult] = useState<string | null>(null)

  function handleFile(file: File) {
    const reader = new FileReader()
    reader.onload = () => setText(String(reader.result ?? ''))
    reader.readAsText(file)
  }

  function downloadTemplate() {
    // 加 UTF-8 BOM，不然国内中文版Excel会按GBK猜编码，中文全部乱码
    const blob = new Blob(['﻿' + TEMPLATE], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '菜品导入模板.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport() {
    const { rows, error } = parseRows(text)
    if (error) {
      setResult(error)
      return
    }
    if (rows.length === 0) {
      setResult('没有可导入的菜品')
      return
    }
    void mutate((d) => importDishes(d, rows))
    setResult(`已导入 ${rows.length} 个菜品`)
    setText('')
  }

  return (
    <Sheet open={open} title="批量导入菜品" onClose={onClose}>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={downloadTemplate}
          className="self-start text-xs text-accent underline"
        >
          下载CSV模板
        </button>

        <input
          type="file"
          accept=".csv,text/csv,text/plain"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) handleFile(file)
          }}
          className="text-sm"
        />

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={'也可以直接把CSV内容粘贴到这里，比如：\n菜名,分类,备注\n番茄炒蛋,中式,家常菜'}
          rows={8}
          className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-accent"
        />

        {result && <p className="text-sm text-ink-muted">{result}</p>}
      </div>
      <div className="mt-5 flex gap-3">
        <button onClick={onClose} className="flex-1 rounded-xl bg-canvas py-2 text-sm font-medium text-ink-muted">
          关闭
        </button>
        <button onClick={handleImport} className="flex-1 rounded-xl bg-accent py-2 text-sm font-medium text-white">
          导入
        </button>
      </div>
    </Sheet>
  )
}
