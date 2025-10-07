import { db } from '../config/db.js'
import { users } from '../models/userModel.js'
import { eq } from 'drizzle-orm'
import { hashPassword } from '../utils/password.js'

export const createUser = async (data: {
  fullName: string
  birthdate: string
  email: string
  password: string
  role?: 'admin' | 'user'
}) => {
  const hashed = await hashPassword(data.password)
  await db.insert(users).values({
    fullName: data.fullName,
    birthdate: new Date(data.birthdate),
    email: data.email,
    password: hashed,
    role: data.role ?? 'user',
  })
}

export const findUserByEmail = async (email: string) => {
  const [user] = await db.select().from(users).where(eq(users.email, email))
  return user
}

export const findUserById = async (id: number) => {
  const [user] = await db.select().from(users).where(eq(users.id, id))
  return user
}

export const getAllUsers = async () => {
  const result = await db.select().from(users).where(eq(users.status, 'active'))
  return result
}

export const updateUserStatus = async (id: number, status: 'active' | 'inactive') => {
  await db.update(users).set({ status }).where(eq(users.id, id))
}
