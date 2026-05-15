const router = require('express').Router();
const db = require('../db');
const { autenticar, exigirRole } = require('../middleware/auth');

router.use(autenticar);

// GET /api/igrejas - List all churches (admin only)
router.get('/', exigirRole('admin'), async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT * FROM igrejas ORDER BY nome`,
      []
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao listar igrejas' });
  }
});

// GET /api/igrejas/:id - Get single church details
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT * FROM igrejas WHERE id = $1`,
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ erro: 'Igreja não encontrada' });
    }
    return res.json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao buscar igreja' });
  }
});

// POST /api/igrejas - Create new church
router.post('/', exigirRole('admin'), async (req, res) => {
  const { nome, cnpj, endereco, cidade, estado, cep, telefone, email, pastor_nome, data_fundacao } = req.body;

  if (!nome) {
    return res.status(400).json({ erro: 'Nome da igreja é obrigatório' });
  }

  try {
    const { rows } = await db.query(
      `INSERT INTO igrejas (nome, cnpj, endereco, cidade, estado, cep, telefone, email, pastor_nome, data_fundacao, ativa)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, true)
       RETURNING *`,
      [nome, cnpj || null, endereco || null, cidade || null, estado || null, cep || null, telefone || null, email || null, pastor_nome || null, data_fundacao || null]
    );
    return res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao criar igreja' });
  }
});

// PUT /api/igrejas/:id - Update church
router.put('/:id', exigirRole('admin'), async (req, res) => {
  const { nome, cnpj, endereco, cidade, estado, cep, telefone, email, pastor_nome, data_fundacao, ativa } = req.body;

  const fields = [];
  const params = [];
  let paramIndex = 1;

  if (nome !== undefined) {
    fields.push(`nome = $${paramIndex}`);
    params.push(nome);
    paramIndex++;
  }
  if (cnpj !== undefined) {
    fields.push(`cnpj = $${paramIndex}`);
    params.push(cnpj || null);
    paramIndex++;
  }
  if (endereco !== undefined) {
    fields.push(`endereco = $${paramIndex}`);
    params.push(endereco || null);
    paramIndex++;
  }
  if (cidade !== undefined) {
    fields.push(`cidade = $${paramIndex}`);
    params.push(cidade || null);
    paramIndex++;
  }
  if (estado !== undefined) {
    fields.push(`estado = $${paramIndex}`);
    params.push(estado || null);
    paramIndex++;
  }
  if (cep !== undefined) {
    fields.push(`cep = $${paramIndex}`);
    params.push(cep || null);
    paramIndex++;
  }
  if (telefone !== undefined) {
    fields.push(`telefone = $${paramIndex}`);
    params.push(telefone || null);
    paramIndex++;
  }
  if (email !== undefined) {
    fields.push(`email = $${paramIndex}`);
    params.push(email || null);
    paramIndex++;
  }
  if (pastor_nome !== undefined) {
    fields.push(`pastor_nome = $${paramIndex}`);
    params.push(pastor_nome || null);
    paramIndex++;
  }
  if (data_fundacao !== undefined) {
    fields.push(`data_fundacao = $${paramIndex}`);
    params.push(data_fundacao || null);
    paramIndex++;
  }
  if (ativa !== undefined) {
    fields.push(`ativa = $${paramIndex}`);
    params.push(ativa);
    paramIndex++;
  }

  fields.push(`atualizado_em = NOW()`);

  params.push(req.params.id);

  try {
    const { rows } = await db.query(
      `UPDATE igrejas SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    if (!rows.length) {
      return res.status(404).json({ erro: 'Igreja não encontrada' });
    }
    return res.json(rows[0]);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao atualizar igreja' });
  }
});

// DELETE /api/igrejas/:id - Soft delete church
router.delete('/:id', exigirRole('admin'), async (req, res) => {
  try {
    const { rows } = await db.query(
      `UPDATE igrejas SET ativa = false WHERE id = $1 RETURNING id`,
      [req.params.id]
    );
    if (!rows.length) {
      return res.status(404).json({ erro: 'Igreja não encontrada' });
    }
    return res.json({ mensagem: 'Igreja deletada com sucesso' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: 'Erro ao deletar igreja' });
  }
});

module.exports = router;
