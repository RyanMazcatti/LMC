-- ==========================================================================
-- OPCIONAL: imóveis de exemplo para demonstrar a vitrine.
-- Rode no SQL Editor depois do schema.sql. Para remover todos de uma vez:
--   delete from public.imoveis where id like 'EX-%';
-- ==========================================================================

insert into public.imoveis
  (id, titulo, finalidade, tipo, preco, bairro, quartos, banheiros, area, descricao, foto, destaque, criado_em)
values
  ('EX-01', 'Cobertura duplex com piscina e vista livre', 'comprar', 'Cobertura', 2450000, 'Barra da Tijuca', 4, 4, 320, 'Terraço com piscina e churrasqueira, sala ampla integrada, 3 vagas e condomínio com lazer completo. Imóvel de exemplo para demonstração da vitrine.', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=75', true, '2026-01-01T00:00:00.000Z'),
  ('EX-02', 'Apartamento 3 quartos perto do Parque Olímpico', 'comprar', 'Apartamento', 1180000, 'Barra Olímpica', 3, 2, 110, 'Suíte, varanda gourmet, 2 vagas e infraestrutura de clube. Próximo ao BRT e a shoppings. Imóvel de exemplo para demonstração da vitrine.', 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=75', false, '2025-12-31T23:59:00.000Z'),
  ('EX-03', 'Casa em condomínio fechado com quintal', 'comprar', 'Casa', 1750000, 'Recreio dos Bandeirantes', 4, 3, 280, 'Casa duplex com quintal, piscina privativa e segurança 24h, a poucos minutos da praia. Imóvel de exemplo para demonstração da vitrine.', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=75', false, '2025-12-31T23:58:00.000Z'),
  ('EX-04', 'Apartamento 2 quartos mobiliado', 'alugar', 'Apartamento', 4200, 'Barra Olímpica', 2, 2, 75, 'Pronto para morar: mobiliado, com ar-condicionado nos quartos e 1 vaga. Condomínio com piscina e academia. Imóvel de exemplo para demonstração da vitrine.', 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=75', false, '2025-12-31T23:57:00.000Z'),
  ('EX-05', 'Studio compacto e iluminado', 'alugar', 'Studio / Kitnet', 2600, 'Jacarepaguá', 1, 1, 38, 'Ideal para quem mora sozinho: cozinha americana, área de serviço e portaria 24h. Imóvel de exemplo para demonstração da vitrine.', 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=75', false, '2025-12-31T23:56:00.000Z'),
  ('EX-06', 'Sala comercial em centro empresarial', 'alugar', 'Sala Comercial', 3500, 'Barra da Tijuca', 0, 1, 42, 'Sala de canto com vista aberta, piso elevado, 1 vaga e recepção no prédio. Imóvel de exemplo para demonstração da vitrine.', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=75', false, '2025-12-31T23:55:00.000Z')
on conflict (id) do nothing;
