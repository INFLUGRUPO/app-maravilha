// Formulários de inscrição do Maravilha Sports & Wellness 2027, respondidos dentro do Guide.
// Texto da equipe (formulário oficial). Cada campo: [tipo, rótulo, opções/extra]. "*" no fim do rótulo = obrigatório.
// Tipos: txt, tel, data, cpf, area, op (escolha única), sn (sim ou não), ok (caixa de aceite), info (texto).
// "se" mostra o campo só quando outro campo tem um valor: { se: ['Possui menos de 18 anos? *', 'Sim'] }.
window.FORMS = (() => {
  const MENOR = 'Possui menos de 18 anos? *';
  const cadastro = { t: 'Seus dados', d: 'Preenchimento obrigatório. O nome e o e-mail vêm do seu login.', c: [
    ['txt', 'Nome completo *', { de: 'nome', ac: 'name' }],
    ['data', 'Data de nascimento *'],
    ['cpf', 'CPF (opcional)', { dica: 'Só se precisar para identificação ou seguro da atividade.' }],
    ['tel', 'Telefone / WhatsApp *'],
    ['txt', 'E-mail *', { de: 'email', so: true }],
    ['txt', 'Cidade e estado de residência *', { ac: 'address-level2' }],
    ['op', 'Você possui passaporte do Réveillon Maravilha? *', ['Sim', 'Não', 'Sou convidado da organização', 'Sou atleta ou influenciador convidado', 'Sou integrante da produção ou parceiro']],
    ['txt', 'Nome do contato de emergência *'],
    ['tel', 'Telefone do contato de emergência *'],
    ['sn', MENOR],
    ['txt', 'Nome completo do responsável legal *', { se: [MENOR, 'Sim'] }],
    ['cpf', 'CPF do responsável *', { se: [MENOR, 'Sim'] }],
    ['tel', 'Telefone do responsável *', { se: [MENOR, 'Sim'] }],
    ['txt', 'Grau de parentesco ou vínculo legal *', { se: [MENOR, 'Sim'] }],
    ['ok', 'Eu, responsável legal, autorizo expressamente a participação e aceito os termos. *', { se: [MENOR, 'Sim'] }]
  ] };
  const parq = { t: 'Prontidão para atividade física (PAR-Q)', d: 'Responda com sinceridade. O questionário não substitui avaliação médica.', c: [
    ['sn', 'Algum médico já informou que você possui uma condição cardíaca e que deveria realizar atividades físicas somente sob orientação profissional? *'],
    ['sn', 'Você sente dor ou desconforto no peito durante a prática de atividades físicas? *'],
    ['sn', 'No último mês, sentiu dor ou desconforto no peito mesmo sem estar praticando atividade física? *'],
    ['sn', 'Você apresenta episódios de tontura, perda de equilíbrio ou perda de consciência? *'],
    ['sn', 'Possui algum problema ósseo, articular ou muscular que possa ser agravado pela prática de atividade física? *'],
    ['sn', 'Utiliza medicamentos prescritos para pressão arterial ou condições cardíacas? *'],
    ['sn', 'Conhece algum outro motivo de saúde pelo qual não deveria realizar atividades físicas sem avaliação ou orientação profissional? *'],
    ['sn', 'Possui alguma condição de saúde, alergia ou restrição relevante para a atividade selecionada? *'],
    ['sn', 'Utiliza algum medicamento que possa interferir na prática esportiva ou que a equipe precise conhecer em uma emergência? *'],
    ['sn', 'Realizou cirurgia recentemente ou está em processo de recuperação de alguma lesão? *'],
    ['sn', 'Existe alguma condição temporária, incluindo gestação, quando aplicável, que exija adaptação ou avaliação antes da atividade? *'],
    ['area', 'Caso tenha respondido sim a alguma pergunta, informe somente os detalhes necessários para a avaliação de segurança', { seSim: true }],
    ['info', 'Se alguma resposta for sim, sua inscrição pode ficar condicionada à avaliação do responsável técnico e, quando necessário, à liberação de um profissional de saúde.']
  ] };
  const TERMO = ['1. Informações de saúde. Prestei informações verdadeiras e atualizadas sobre minhas condições de saúde, limitações físicas, medicamentos e demais fatores relevantes para a prática da modalidade selecionada.',
    '2. Condições de participação. Comprometo-me a participar somente das atividades compatíveis com minhas condições físicas, meu nível técnico e as orientações recebidas dos profissionais responsáveis.',
    '3. Avaliação profissional. Estou ciente de que a organização poderá solicitar avaliação complementar ou liberação de profissional de saúde, quando necessária para minha segurança.',
    '4. Ciência dos riscos. Reconheço que atividades esportivas, aquáticas, recreativas e de recuperação física apresentam riscos inerentes, incluindo quedas, lesões, fadiga, desidratação, alterações de pressão arterial, exposição solar e acidentes relacionados às condições ambientais. Compreendo que atividades realizadas no mar, na areia, em dunas e terrenos irregulares possuem riscos adicionais.',
    '5. Orientações de segurança. Comprometo-me a respeitar as instruções dos professores, instrutores, guias e integrantes da produção, bem como utilizar os equipamentos de proteção exigidos.',
    '6. Alterações nas condições de saúde. Comprometo-me a informar imediatamente à equipe qualquer alteração no meu estado de saúde, dor, mal-estar, tontura, dificuldade respiratória ou outro sintoma que possa comprometer minha segurança.',
    '7. Consumo de substâncias. Comprometo-me a não participar das atividades sob efeito de álcool ou outras substâncias que comprometam minha capacidade física, percepção ou tomada de decisão.',
    '8. Atendimento emergencial. Estou ciente de que, em caso de emergência, a equipe poderá acionar os serviços de atendimento e resgate, bem como meu contato de emergência, observadas as circunstâncias e a legislação aplicável.',
    '9. Interrupção da atividade. Reconheço que a organização e os profissionais responsáveis poderão interromper ou restringir minha participação diante de condições técnicas, físicas, climáticas ou ambientais que representem risco à segurança.',
    '10. Responsabilidade. Comprometo-me a agir de forma responsável, respeitando meus limites e as regras da atividade. Este termo não exclui nem limita os direitos do participante ou as responsabilidades legais dos organizadores e prestadores de serviços.',
    '11. Confirmação. Declaro que li, compreendi e concordo com as condições apresentadas, assumindo o compromisso de colaborar com a segurança individual e coletiva durante as atividades.'];
  const final = { t: 'Termos e assinatura', c: [
    ['termo', 'Termo de Compromisso de Saúde, Ciência de Riscos e Responsabilidade', TERMO],
    ['ok', 'Li, compreendi e concordo com o Termo de Compromisso de Saúde, Ciência de Riscos e Responsabilidade. *'],
    ['info', 'Seus dados servem para gestão das inscrições, controle de vagas, comunicação operacional e segurança. Os dados de saúde ficam restritos aos profissionais autorizados e não são repassados a patrocinadores para fins comerciais.'],
    ['ok', 'Autorizo expressamente o tratamento das informações de saúde fornecidas para avaliação de segurança, organização da minha participação e atendimento relacionado às atividades selecionadas. *'],
    ['op', 'Uso de imagem nos registros institucionais e promocionais do evento *', ['Autorizo', 'Não autorizo']],
    ['op', 'Receber informações sobre futuras experiências e eventos *', ['Aceito', 'Não aceito']],
    ['txt', 'Assinatura: nome completo do participante *', { de: 'nome' }],
    ['ok', 'Declaro que o preenchimento do meu nome completo, associado aos aceites deste formulário, representa minha manifestação eletrônica de vontade. Confirmo minha assinatura eletrônica. *']
  ] };
  const NIVEL = ['Iniciante', 'Intermediário', 'Avançado'];
  return {
    running: { nome: 'Maravilha Run Club', resumo: '28/12, concentração às 5h30. Percurso Vila Maravilha → Mirante → Ventaya. Horário da largada a confirmar. 50 vagas. Exclusivo para quem tem passaporte.', secoes: [cadastro, { t: 'Sobre a sua corrida', c: [
      ['op', 'Qual seu nível de experiência com corrida? *', NIVEL],
      ['op', 'Qual distância costuma correr regularmente? *', ['Menos de 3 km', 'De 3 a 5 km', 'De 5 a 10 km', 'Mais de 10 km']],
      ['op', 'Qual seu ritmo médio de corrida (pace)? *', ['Abaixo de 4min30s/km', 'Entre 4min30s e 5min30s/km', 'Entre 5min30s e 6min30s/km', 'Entre 6min30s e 7min30s/km', 'Acima de 7min30s/km', 'Não sei informar']],
      ['sn', 'Já realizou corridas em areia, trilhas ou terrenos irregulares? *'],
      ['sn', 'Consegue completar o percurso alternando corrida e caminhada? *'],
      ['area', 'Possui alguma restrição para subidas, descidas ou atividades prolongadas?'],
      ['ok', 'Estou ciente de que o percurso apresenta trechos técnicos, areia, subidas e descidas. *'],
      ['ok', 'Concordo em respeitar as orientações dos guias e utilizar os pontos de apoio quando necessário. *']
    ] }, parq, final] },
    lis: { nome: 'LIS Experience · Yoga nas Dunas', resumo: '30/12, das 5h às 7h, ao nascer do sol. 15 vagas. Exclusivo para quem tem passaporte e restrito a convidados da organização.', secoes: [cadastro, { t: 'Sobre a experiência', c: [
      ['sn', 'Você recebeu convite da organização? *'],
      ['op', 'Qual seu nível de experiência com yoga? *', ['Nunca pratiquei', 'Iniciante', 'Intermediário', 'Avançado']],
      ['sn', 'Possui alguma dificuldade de locomoção em areia ou terrenos irregulares? *'],
      ['area', 'Possui alguma limitação física que exija adaptação durante a prática?'],
      ['sn', 'Possui tapete próprio de yoga? *'],
      ['area', 'Necessita de algum suporte específico para participar da experiência?']
    ] }, parq, final] }
  };
})();
