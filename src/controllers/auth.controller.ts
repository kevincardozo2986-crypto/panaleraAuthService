import { Request, Response } from "express";
import prisma from "../config/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Prisma } from "@prisma/client";

export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                role
            },
        });
        res.status(201).json({ message: "Usuario Registrado con Exito", user })
    } catch (error) {
        // aqui vamos a validar si el email esta duplicado
        // prisma tiene una validacion para cuando se utiliza el unique (p2002)
        if (error instanceof Prisma.PrismaClientKnownRequestError) {//esta linea es para instancear el error
            if (error.code === "P2002") {
                res.status(409).json({ error: "El email ya está registrado" });
                return;  // Detiene aquí, no sigue
            }
        }
        res.status(500).json({ error: "Usuario no Registrado" });
    }
};
export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;
        const user = await prisma.user.findUnique({
            where: { email }
        });
        if (!user) {
            res.status(404).json({ error: "Usuario no encontrado" });
            return;
        }
        // isMacht es como cuando  coincides con una persona 
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            res.status(401).json({ error: "Credenciales incorrectas" });
            return;
        }
        // aqui se crea el token que se envia.
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET as string,
            { expiresIn: "1h" }
        );
        res.json({ message: "Login exitoso", token });
    } catch (error) {
       res.status(500).json({error:"Error al iniciar sesion"})
    }
}
