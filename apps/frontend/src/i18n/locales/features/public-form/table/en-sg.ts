import { Table } from '.'

export const enSG: Table = {
  addAnotherRow: 'Add another row',
  addAnotherRowAria: 'to the table.',
  rowAria: 'The table currently has ',
  row: '{count, plural, =1 {# row} other {# rows}}',
  rowMax: '{currentRows} out of max {count, plural, =1 {# row} other {# rows}}',
  tableDescription: {
    noAddRows:
      'This is a table field. There {count, plural, =0 {are 0 rows} =1 {is 1 row} other {are # rows}}, excluding the header row.',
    addRows:
      'This is a table field. There {count, plural, =0 {are 0 rows} =1 {is 1 row} other {are # rows}}, excluding the header row. You can add more rows if you\'d like by clicking the "Add another row" button below.',
    addRowsMax:
      'This is a table field. There {count, plural, =0 {are 0 rows} =1 {is 1 row} other {are # rows}}, excluding the header row. You can add more rows if you\'d like by clicking the "Add another row" button below, up to {maximumRows} rows',
  },
  removeRow: 'Remove row',
}
