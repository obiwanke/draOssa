import { Request, Response } from 'express';
import pool from '../config/db';

export const getAllNews = async (req: Request, res: Response) => {
  try {
    const [rows]: any = await pool.query(`
      SELECT 
        id, 
        titulo AS "title", 
        resumen AS "summary", 
        contenido AS "content", 
        imagen_url AS "imageUrl", 
        DATE_FORMAT(fecha_publicacion, '%d %b %Y') AS "date"
      FROM noticias_salud 
      ORDER BY fecha_publicacion DESC
    `);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error obteniendo noticias:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

export const createNews = async (req: Request, res: Response) => {
  try {
    const { title, summary, content, imageUrl } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ message: 'Título y contenido son obligatorios' });
    }

    const [result]: any = await pool.query(`
      INSERT INTO noticias_salud (titulo, resumen, contenido, imagen_url)
      VALUES (?, ?, ?, ?)
    `, [title, summary || null, content, imageUrl || null]);

    res.status(201).json({ 
      id: result.insertId, 
      message: 'Noticia creada correctamente',
      title, summary, content, imageUrl 
    });
  } catch (error) {
    console.error('Error creando noticia:', error);
    res.status(500).json({ message: 'Error interno del servidor al crear noticia' });
  }
};
