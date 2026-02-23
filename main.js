const {Client} = require('pg');
const express = require('express');

const app = express();
app.use(express.json());



const conection = new Client({
    host: 'localhost',
    port: 5432,
    user: 'postgres',
    password: 'root',
    database: 'firstBD' 
});

conection.connect().then(() => {
    console.log('Conectado com sucesso');
}).catch((err) => {
    console.error('Erro na conecão', err);
});

// Rota para inserir um novo usuário
app.post('/usuario', (req, res) => {
    const {nome, email} = req.body;

    const insert_query = 'INSERT INTO usuarios (nome, email) VALUES ($1, $2) RETURNING *';
    conection.query(insert_query, [nome, email])
        .then(result => {
            console.log('Usuário inserido com sucesso');
            console.log(result.rows[0]);
            res.status(201).json(result.rows[0]);
        })
        .catch(err => {
            console.error('Erro ao inserir usuário', err);
            res.status(500).json({error: 'Erro ao inserir usuário'});
        });
})

// Rota para listar todos os usuários
app.get('/usuarios', (req, res) => {
    const query = "SELECT * FROM usuarios;"
    conection.query(query)
        .then(result => {
            if (result.rows.length > 0) {
                console.log('Usuários listados com sucesso');
                console.log(result.rows);
                res.status(200).json(result.rows);
            } else {
                res.status(404).json({error: 'Nenhum usuário encontrado'});
            }
        })
        .catch(err => {
            console.error('Erro ao listar usuários', err);
            res.status(500).json({error: 'Erro ao listar usuários'});
        });
})

// Rota para listar um unico usuário
app.get('/usuario/:id', (req, res) => {
    const {id} = req.params;
    const query = "SELECT * FROM usuarios WHERE id = $1;";
    conection.query(query, [id])
        .then(result => {
            if (result.rows.length > 0) {
                console.log('Usuário encontrado com sucesso');
                console.log(result.rows[0]);
                res.status(200).json(result.rows[0]);
            } else {
                res.status(404).json({error: 'Usuário não encontrado'});
            }
        })
        .catch(err => {
            console.error('Erro ao buscar usuário', err);
            res.status(500).json({error: 'Erro ao buscar usuário'});
        });
})

// Rota de pesquisa por nome
app.get('/usuarios/search', (req, res) => {
    const {nome} = req.query;

    const query = "SELECT * FROM usuarios WHERE nome ILIKE $1;";
    conection.query(query, [`%${nome}%`])
        .then(result => {
            if (result.rows.length > 0) {
                console.log('Usuários encontrados com sucesso');
                console.log(result.rows);
                res.status(200).json(result.rows);
            } else {
                res.status(404).json({error: 'Nenhum usuário encontrado'});
            }
        })
        .catch(err => {
            console.error('Erro ao buscar usuários', err);
            res.status(500).json({error: 'Erro ao buscar usuários'});
        });
})

// Rota para deletar um usuário
app.delete('/usuario/:id', (req, res) => {
    const {id} = req.params;
    const query = "DELETE FROM usuarios WHERE id = $1 RETURNING *;";
    conection.query(query, [id])
        .then(result => {
            if (result.rows.length > 0) {
                console.log('Usuário deletado com sucesso');
                console.log(result.rows[0]);
                res.status(200).json(result.rows[0]);
            } else {
                res.status(404).json({error: 'Usuário não encontrado'});
            }
        })
        .catch(err => {
            console.error('Erro ao deletar usuário', err);
            res.status(500).json({error: 'Erro ao deletar usuário'});
        });
})

// Rota para atualizar um usuário
app.put('/usuario/:id', (req, res) => {
    const {id} = req.params;
    const {nome, email} = req.body;

    const query = "UPDATE usuarios SET nome = $1, email = $2 WHERE id = $3 RETURNING *;";
    conection.query(query, [nome, email, id])
        .then(result => {
            if (result.rows.length > 0) {
                console.log('Usuário atualizado com sucesso');
                console.log(result.rows[0]);
                res.status(200).json(result.rows[0]);
            } else {
                res.status(404).json({error: 'Usuário não encontrado'});
            }
        })
        .catch(err => {
            console.error('Erro ao atualizar usuário', err);
            res.status(500).json({error: 'Erro ao atualizar usuário'});
        });
})

// Iniciar o servidor
app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});
