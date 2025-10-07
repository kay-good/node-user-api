import { mysqlTable, int, varchar, timestamp, mysqlEnum, date } from 'drizzle-orm/mysql-core'

export const users = mysqlTable('users', {
  id: int('id').primaryKey().autoincrement(),

  fullName: varchar('full_name', { length: 255 }).notNull(),
  birthdate: date('birthdate').notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),

  role: mysqlEnum('role', ['admin', 'user']).default('user').notNull(),
  status: mysqlEnum('status', ['active', 'inactive']).default('active').notNull(),

  createdAt: timestamp('created_at').defaultNow().notNull(),
})
