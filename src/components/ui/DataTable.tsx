import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Eye, Edit, Trash2, MessageSquare } from "lucide-react"

interface DataTableColumn<T> {
  key: keyof T
  label: string
  render?: (value: any, item: T) => React.ReactNode
}

interface DataTableProps<T> {
  data: T[]
  columns: DataTableColumn<T>[]
  actions?: {
    view?: (item: T) => void
    edit?: (item: T) => void
    delete?: (item: T) => void
    message?: (item: T) => void
  }
  isLoading?: boolean
}

export function DataTable<T>({ data, columns, actions, isLoading }: DataTableProps<T>) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-[hsl(var(--foreground))]0">Loading...</div>
      </div>
    )
  }

  return (
    <div className="bg-[hsl(var(--background))] rounded-lg shadow">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((column) => (
              <TableHead key={String(column.key)}>{column.label}</TableHead>
            ))}
            {actions && <TableHead>Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((item, index) => (
            <TableRow key={index}>
              {columns.map((column) => (
                <TableCell key={String(column.key)}>
                  {column.render 
                    ? column.render(item[column.key], item)
                    : String(item[column.key] || '')
                  }
                </TableCell>
              ))}
              {actions && (
                <TableCell>
                  <div className="flex items-center gap-2">
                    {actions.message && (
                      <Button size="sm" variant="ghost" onClick={() => actions.message!(item)}>
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                    )}
                    {actions.view && (
                      <Button size="sm" variant="ghost" onClick={() => actions.view!(item)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                    )}
                    {actions.edit && (
                      <Button size="sm" variant="ghost" onClick={() => actions.edit!(item)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                    )}
                    {actions.delete && (
                      <Button size="sm" variant="ghost" onClick={() => actions.delete!(item)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
