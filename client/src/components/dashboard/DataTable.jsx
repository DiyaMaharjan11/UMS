export default function DataTable({ columns = [], rows = [] }) {
  return (
    <div className="overflow-auto rounded-lg border border-app-border">
      <table className="w-full text-sm">
        <thead className="bg-app-panel text-app-text">
          <tr>
            {columns.map((col) => (
              <th key={col} className="text-left px-3 py-2">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row, index) => (
              <tr key={index} className="border-t border-app-border text-app-softText">
                {columns.map((col) => (
                  <td key={col} className="px-3 py-2">
                    {row[col] ?? '-'}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td className="px-3 py-3 text-app-mutedText" colSpan={columns.length || 1}>
                No data.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
