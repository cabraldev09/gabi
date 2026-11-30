-- 005 · avaliações no site: só aparecem com o aceite da cliente E a aprovação da confeiteira
ALTER TABLE reviews ADD COLUMN public   INTEGER NOT NULL DEFAULT 0;   -- a cliente marcou "pode mostrar no site"
ALTER TABLE reviews ADD COLUMN approved INTEGER NOT NULL DEFAULT 0;   -- a confeiteira aprovou
