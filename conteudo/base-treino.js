// Base de treino usada em todos os exercícios de SQL.
export const BASE_TREINO = `CREATE TABLE transportadoras (id INTEGER PRIMARY KEY, nome TEXT, uf TEXT);
CREATE TABLE clientes (id INTEGER PRIMARY KEY, nome TEXT, cidade TEXT);
CREATE TABLE entregas (id INTEGER PRIMARY KEY, cliente_id INTEGER, transportadora_id INTEGER, data_pedido DATE, data_prevista DATE, data_entrega DATE, valor_frete DECIMAL(10,2), peso_kg INTEGER);
INSERT INTO transportadoras VALUES (1,'Rápida Log','SP'),(2,'Via Sul','PR'),(3,'NorteCargo','PA'),(4,'Serra Express','MG');
INSERT INTO clientes VALUES (1,'Mercado Lua','São Paulo'),(2,'Farmácia Sol','Campinas'),(3,'Padaria Ipê','Curitiba'),(4,'Loja Azul','Belém'),(5,'Oficina Dois','São Paulo');
INSERT INTO entregas VALUES (1,1,1,'2026-01-05','2026-01-08','2026-01-07',120.00,30),(2,1,2,'2026-01-10','2026-01-15','2026-01-18',200.00,55),(3,2,1,'2026-01-12','2026-01-14','2026-01-14',90.00,12),(4,3,2,'2026-01-20','2026-01-24','2026-01-23',150.00,40),(5,4,3,'2026-02-02','2026-02-10','2026-02-15',480.00,80),(6,2,1,'2026-02-05','2026-02-07','2026-02-09',110.00,20),(7,1,1,'2026-02-11','2026-02-14','2026-02-13',130.00,33),(8,3,2,'2026-02-18','2026-02-22',NULL,175.00,45),(9,4,3,'2026-03-01','2026-03-09','2026-03-09',510.00,90),(10,1,2,'2026-03-04','2026-03-09','2026-03-12',210.00,60),(11,2,1,'2026-03-10','2026-03-12',NULL,95.00,15),(12,3,1,'2026-03-15','2026-03-19','2026-03-18',160.00,42);`;

export const TABELAS = {
  entregas: [
    { campo: 'id', exemplo: '1' },
    { campo: 'cliente_id', exemplo: '1' },
    { campo: 'transportadora_id', exemplo: '1' },
    { campo: 'data_pedido', exemplo: '2026-01-05' },
    { campo: 'data_prevista', exemplo: '2026-01-08' },
    { campo: 'data_entrega', exemplo: '2026-01-07 ou vazio' },
    { campo: 'valor_frete', exemplo: '120' },
    { campo: 'peso_kg', exemplo: '30' },
  ],
  transportadoras: [
    { campo: 'id', exemplo: '1' },
    { campo: 'nome', exemplo: 'Rápida Log' },
    { campo: 'uf', exemplo: 'SP' },
  ],
  clientes: [
    { campo: 'id', exemplo: '1' },
    { campo: 'nome', exemplo: 'Mercado Lua' },
    { campo: 'cidade', exemplo: 'São Paulo' },
  ],
};
