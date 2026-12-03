CREATE TABLE public.centers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 1000),
  city text NOT NULL CHECK (char_length(city) BETWEEN 2 AND 80),
  neighborhood text NOT NULL DEFAULT '' CHECK (char_length(neighborhood) <= 80),
  address text NOT NULL DEFAULT '' CHECK (char_length(address) <= 200),
  whatsapp text NOT NULL DEFAULT '' CHECK (char_length(whatsapp) <= 30),
  email text NOT NULL DEFAULT '' CHECK (char_length(email) <= 120),
  hours text NOT NULL DEFAULT '' CHECK (char_length(hours) <= 120),
  categories text[] NOT NULL DEFAULT '{}',
  needs text NOT NULL DEFAULT '' CHECK (char_length(needs) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.centers TO anon, authenticated;
GRANT ALL ON public.centers TO service_role;
ALTER TABLE public.centers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Centers are public" ON public.centers FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can register a center" ON public.centers FOR INSERT TO anon, authenticated
  WITH CHECK (whatsapp <> '' OR email <> '');

INSERT INTO public.centers (name, description, city, neighborhood, address, whatsapp, email, hours, categories, needs) VALUES
('Centro Comunitário Esperança', 'Atendemos 120 famílias com cestas básicas e reforço escolar.', 'São Paulo', 'Capão Redondo', 'Rua das Flores, 210', '5511990000001', 'contato@esperanca.org', 'Seg a Sex, 9h às 17h', '{Alimentos,Material escolar}', 'Arroz, feijão, óleo e cadernos para 40 crianças.'),
('Associação Mãos Unidas', 'Distribuição de roupas e agasalhos para pessoas em situação de rua.', 'Belo Horizonte', 'Barreiro', 'Av. Central, 55', '5531990000002', '', 'Ter e Qui, 14h às 19h', '{Roupas,Higiene}', 'Agasalhos adultos, meias, sabonete e escova de dente.'),
('Casa do Bairro Vila Nova', 'Apoio a mães e bebês da comunidade.', 'Recife', 'Vila Nova', 'Rua do Sol, 12', '', 'casadobairro@email.com', 'Sáb, 8h às 12h', '{Infantil,Alimentos}', 'Fraldas tamanho G e XG, leite em pó.');