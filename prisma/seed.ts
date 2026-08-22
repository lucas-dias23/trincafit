import { PrismaClient, MuscleGroup, Equipment, Level, TrainingLocation, MealType } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type ExerciseSeed = {
  name: string;
  muscleGroup: MuscleGroup;
  equipment: Equipment;
  level: Level;
  location: TrainingLocation;
  instructions: string;
  cautions?: string;
  musclesWorked: string;
};

const EXERCISES: ExerciseSeed[] = [
  { name: "Flexão de braço", muscleGroup: "PEITO", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "AMBOS", instructions: "Apoie as mãos um pouco mais largas que os ombros, mantenha o corpo alinhado da cabeça aos pés e desça o peito até quase tocar o chão, depois empurre de volta.", cautions: "Se sentir dor no punho, apoie sobre os punhos fechados ou use halteres como apoio.", musclesWorked: "Peitoral, tríceps, ombros" },
  { name: "Flexão inclinada", muscleGroup: "PEITO", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "CASA", instructions: "Apoie as mãos em um banco ou superfície elevada e execute a flexão normalmente. Quanto mais alta a superfície, mais leve o movimento.", musclesWorked: "Peitoral inferior, tríceps" },
  { name: "Supino reto com halteres", muscleGroup: "PEITO", equipment: "HALTERES", level: "INTERMEDIARIO", location: "AMBOS", instructions: "Deitado no banco, empurre os halteres para cima até estender os braços, controlando a descida até a altura do peito.", cautions: "Mantenha os pés firmes no chão e evite arquear demais a lombar.", musclesWorked: "Peitoral, tríceps, ombros" },
  { name: "Crucifixo com halteres", muscleGroup: "PEITO", equipment: "HALTERES", level: "INTERMEDIARIO", location: "ACADEMIA", instructions: "Deitado no banco, abra os braços com leve flexão nos cotovelos até sentir alongamento no peito e retorne.", musclesWorked: "Peitoral" },
  { name: "Remada com halteres", muscleGroup: "COSTAS", equipment: "HALTERES", level: "INICIANTE", location: "AMBOS", instructions: "Incline o tronco à frente mantendo a coluna neutra e puxe os halteres em direção à cintura, apertando as escápulas.", musclesWorked: "Costas, bíceps" },
  { name: "Remada com elástico", muscleGroup: "COSTAS", equipment: "ELASTICO", level: "INICIANTE", location: "CASA", instructions: "Prenda o elástico em um ponto fixo, sente ou fique em pé e puxe em direção ao abdômen apertando as costas.", musclesWorked: "Costas, bíceps" },
  { name: "Puxada na polia", muscleGroup: "COSTAS", equipment: "MAQUINA", level: "INTERMEDIARIO", location: "ACADEMIA", instructions: "Segure a barra um pouco mais larga que os ombros e puxe até a altura do peito, controlando a subida.", musclesWorked: "Costas, bíceps" },
  { name: "Superman", muscleGroup: "COSTAS", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "CASA", instructions: "Deitado de bruços, eleve braços e pernas ao mesmo tempo contraindo a lombar, segure por um instante e desça controlado.", musclesWorked: "Lombar, glúteos" },
  { name: "Agachamento livre", muscleGroup: "PERNAS", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "AMBOS", instructions: "Pés na largura dos ombros, desça flexionando quadril e joelhos como se fosse sentar, mantendo o peito erguido.", cautions: "Evite deixar os joelhos ultrapassarem muito a ponta dos pés se sentir desconforto.", musclesWorked: "Quadríceps, glúteos, posterior" },
  { name: "Agachamento com halteres", muscleGroup: "PERNAS", equipment: "HALTERES", level: "INTERMEDIARIO", location: "AMBOS", instructions: "Segure um halter em cada mão ao lado do corpo e execute o agachamento normalmente.", musclesWorked: "Quadríceps, glúteos" },
  { name: "Afundo", muscleGroup: "PERNAS", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "AMBOS", instructions: "Dê um passo à frente e desça o joelho de trás em direção ao chão, mantendo o tronco ereto, depois retorne.", musclesWorked: "Quadríceps, glúteos" },
  { name: "Cadeira extensora", muscleGroup: "PERNAS", equipment: "MAQUINA", level: "INTERMEDIARIO", location: "ACADEMIA", instructions: "Sentado na máquina, estenda as pernas controladamente e retorne sem soltar o peso de forma brusca.", musclesWorked: "Quadríceps" },
  { name: "Stiff com halteres", muscleGroup: "PERNAS", equipment: "HALTERES", level: "INTERMEDIARIO", location: "AMBOS", instructions: "Com leve flexão nos joelhos, desça os halteres deslizando próximos às pernas até sentir alongamento no posterior.", cautions: "Mantenha a coluna neutra durante todo o movimento.", musclesWorked: "Posterior de coxa, glúteos" },
  { name: "Elevação de panturrilha", muscleGroup: "PERNAS", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "AMBOS", instructions: "Em pé, eleve os calcanhares o máximo possível e desça controladamente.", musclesWorked: "Panturrilhas" },
  { name: "Elevação lateral com halteres", muscleGroup: "OMBROS", equipment: "HALTERES", level: "INICIANTE", location: "AMBOS", instructions: "Com halteres ao lado do corpo, eleve os braços lateralmente até a altura dos ombros e desça devagar.", musclesWorked: "Deltoides" },
  { name: "Desenvolvimento com halteres", muscleGroup: "OMBROS", equipment: "HALTERES", level: "INTERMEDIARIO", location: "AMBOS", instructions: "Sentado ou em pé, empurre os halteres para cima até quase estender os cotovelos e retorne à altura dos ombros.", musclesWorked: "Deltoides, tríceps" },
  { name: "Elevação frontal com elástico", muscleGroup: "OMBROS", equipment: "ELASTICO", level: "INICIANTE", location: "CASA", instructions: "Pise no elástico e eleve os braços à frente até a altura dos ombros.", musclesWorked: "Deltoides" },
  { name: "Rosca direta com halteres", muscleGroup: "BRACOS", equipment: "HALTERES", level: "INICIANTE", location: "AMBOS", instructions: "Com os cotovelos fixos ao lado do corpo, flexione os braços levando os halteres em direção aos ombros.", musclesWorked: "Bíceps" },
  { name: "Rosca com elástico", muscleGroup: "BRACOS", equipment: "ELASTICO", level: "INICIANTE", location: "CASA", instructions: "Pise no elástico e flexione os braços em direção aos ombros, controlando a volta.", musclesWorked: "Bíceps" },
  { name: "Tríceps testa", muscleGroup: "BRACOS", equipment: "HALTERES", level: "INTERMEDIARIO", location: "ACADEMIA", instructions: "Deitado, leve os halteres em direção à testa flexionando apenas os cotovelos e retorne.", musclesWorked: "Tríceps" },
  { name: "Tríceps no banco", muscleGroup: "BRACOS", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "AMBOS", instructions: "Apoie as mãos na borda de um banco ou cadeira, desça o corpo flexionando os cotovelos e empurre de volta.", musclesWorked: "Tríceps" },
  { name: "Elevação de quadril", muscleGroup: "GLUTEOS", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "AMBOS", instructions: "Deitado com joelhos flexionados, eleve o quadril contraindo os glúteos no topo e desça controlado.", musclesWorked: "Glúteos, posterior" },
  { name: "Ponte com elástico", muscleGroup: "GLUTEOS", equipment: "ELASTICO", level: "INICIANTE", location: "CASA", instructions: "Com o elástico acima dos joelhos, execute a elevação de quadril afastando levemente os joelhos.", musclesWorked: "Glúteos" },
  { name: "Coice na polia", muscleGroup: "GLUTEOS", equipment: "MAQUINA", level: "INTERMEDIARIO", location: "ACADEMIA", instructions: "Com o cabo preso no tornozelo, empurre a perna para trás contraindo o glúteo e retorne controlado.", musclesWorked: "Glúteos" },
  { name: "Prancha", muscleGroup: "CORE", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "AMBOS", instructions: "Apoie antebraços e pontas dos pés no chão, mantendo o corpo alinhado e o abdômen contraído pelo tempo indicado.", musclesWorked: "Core, lombar" },
  { name: "Abdominal supra", muscleGroup: "CORE", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "AMBOS", instructions: "Deitado com joelhos flexionados, eleve o tronco em direção aos joelhos contraindo o abdômen.", musclesWorked: "Abdômen" },
  { name: "Prancha lateral", muscleGroup: "CORE", equipment: "PESO_CORPORAL", level: "INTERMEDIARIO", location: "AMBOS", instructions: "Apoiado em um antebraço e na lateral do pé, mantenha o corpo alinhado sem deixar o quadril cair.", musclesWorked: "Oblíquos, core" },
  { name: "Polichinelo", muscleGroup: "CARDIO", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "AMBOS", instructions: "Salte abrindo pernas e braços simultaneamente e retorne à posição inicial em ritmo constante.", musclesWorked: "Corpo todo, condicionamento" },
  { name: "Burpee", muscleGroup: "CARDIO", equipment: "PESO_CORPORAL", level: "INTERMEDIARIO", location: "AMBOS", instructions: "Agache, apoie as mãos no chão, jogue as pernas para trás, retorne e salte para cima.", cautions: "Reduza o ritmo se sentir falta de ar excessiva ou desconforto nas articulações.", musclesWorked: "Corpo todo, condicionamento" },
  { name: "Corrida estacionária", muscleGroup: "CARDIO", equipment: "PESO_CORPORAL", level: "INICIANTE", location: "CASA", instructions: "Corra no lugar elevando os joelhos em ritmo confortável pelo tempo indicado.", musclesWorked: "Corpo todo, condicionamento" },
];

type SplitExerciseSeed = { name: string; sets: number; reps: string; restSeconds: number };
type SplitSessionSeed = { name: string; focus: string; estimatedDurationMin: number; exercises: SplitExerciseSeed[] };
type SplitTemplateSeed = {
  name: string;
  description: string;
  location: TrainingLocation;
  frequency: number;
  order: number;
  sessions: SplitSessionSeed[];
};

/**
 * Engine de divisão de treinos: cada entrada é um WorkoutSplitTemplate
 * (WorkoutPlan com isTemplate=true) — uma estratégia de divisão própria para
 * uma frequência semanal específica, não uma repetição do mesmo template.
 * Novas divisões (ou frequências) podem ser adicionadas aqui sem tocar na
 * lógica de atribuição em src/lib/workout-split-engine.ts.
 */
const SPLIT_TEMPLATES: SplitTemplateSeed[] = [
  // ---------- CASA ----------
  {
    name: "Full Body A/B — Casa",
    description: "Duas sessões de corpo inteiro para quem treina 2x por semana em casa.",
    location: "CASA",
    frequency: 2,
    order: 1,
    sessions: [
      {
        name: "Full Body A",
        focus: "Corpo inteiro",
        estimatedDurationMin: 40,
        exercises: [
          { name: "Polichinelo", sets: 3, reps: "40s", restSeconds: 30 },
          { name: "Agachamento livre", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Flexão de braço", sets: 3, reps: "10", restSeconds: 45 },
          { name: "Remada com elástico", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Prancha", sets: 3, reps: "30s", restSeconds: 30 },
        ],
      },
      {
        name: "Full Body B",
        focus: "Corpo inteiro",
        estimatedDurationMin: 40,
        exercises: [
          { name: "Corrida estacionária", sets: 3, reps: "40s", restSeconds: 30 },
          { name: "Afundo", sets: 3, reps: "12 cada lado", restSeconds: 45 },
          { name: "Flexão inclinada", sets: 3, reps: "12", restSeconds: 45 },
          { name: "Rosca com elástico", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Abdominal supra", sets: 3, reps: "15", restSeconds: 30 },
        ],
      },
    ],
  },
  {
    name: "Corpo Inteiro em Casa",
    description: "Três sessões de corpo inteiro para quem treina 3x por semana em casa.",
    location: "CASA",
    frequency: 3,
    order: 2,
    sessions: [
      {
        name: "Corpo Inteiro A",
        focus: "Corpo inteiro",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Polichinelo", sets: 3, reps: "40s", restSeconds: 30 },
          { name: "Agachamento livre", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Flexão de braço", sets: 3, reps: "10", restSeconds: 45 },
          { name: "Remada com elástico", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Afundo", sets: 3, reps: "12 cada lado", restSeconds: 45 },
          { name: "Prancha", sets: 3, reps: "30s", restSeconds: 30 },
        ],
      },
      {
        name: "Corpo Inteiro B",
        focus: "Corpo inteiro",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Corrida estacionária", sets: 3, reps: "40s", restSeconds: 30 },
          { name: "Elevação de quadril", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Flexão inclinada", sets: 3, reps: "12", restSeconds: 45 },
          { name: "Rosca com elástico", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Elevação de panturrilha", sets: 3, reps: "20", restSeconds: 30 },
          { name: "Abdominal supra", sets: 3, reps: "15", restSeconds: 30 },
        ],
      },
      {
        name: "Corpo Inteiro C",
        focus: "Corpo inteiro",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Polichinelo", sets: 3, reps: "40s", restSeconds: 30 },
          { name: "Ponte com elástico", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Tríceps no banco", sets: 3, reps: "12", restSeconds: 40 },
          { name: "Elevação frontal com elástico", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Afundo", sets: 3, reps: "12 cada lado", restSeconds: 45 },
          { name: "Prancha lateral", sets: 2, reps: "20s cada lado", restSeconds: 30 },
        ],
      },
    ],
  },
  {
    name: "Superior/Inferior em Casa",
    description: "Divisão superior/inferior para quem treina 4x por semana em casa.",
    location: "CASA",
    frequency: 4,
    order: 3,
    sessions: [
      {
        name: "Superior A",
        focus: "Peito, costas e braços",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Flexão de braço", sets: 3, reps: "10", restSeconds: 45 },
          { name: "Remada com elástico", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Tríceps no banco", sets: 3, reps: "12", restSeconds: 40 },
          { name: "Elevação frontal com elástico", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Prancha", sets: 3, reps: "30s", restSeconds: 30 },
        ],
      },
      {
        name: "Inferior A",
        focus: "Pernas e glúteos",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Agachamento livre", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Afundo", sets: 3, reps: "12 cada lado", restSeconds: 45 },
          { name: "Ponte com elástico", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Elevação de panturrilha", sets: 3, reps: "20", restSeconds: 30 },
        ],
      },
      {
        name: "Superior B",
        focus: "Peito, costas e braços",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Flexão inclinada", sets: 3, reps: "12", restSeconds: 45 },
          { name: "Rosca com elástico", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Superman", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Prancha lateral", sets: 2, reps: "20s cada lado", restSeconds: 30 },
        ],
      },
      {
        name: "Inferior B",
        focus: "Pernas e glúteos",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Agachamento livre", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Elevação de quadril", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Elevação de panturrilha", sets: 3, reps: "20", restSeconds: 30 },
          { name: "Corrida estacionária", sets: 3, reps: "40s", restSeconds: 30 },
        ],
      },
    ],
  },
  {
    name: "Divisão Regional em Casa",
    description: "Divisão por regiões musculares para quem treina 5x por semana em casa.",
    location: "CASA",
    frequency: 5,
    order: 4,
    sessions: [
      {
        name: "Peito + Tríceps",
        focus: "Peito e tríceps",
        estimatedDurationMin: 30,
        exercises: [
          { name: "Flexão de braço", sets: 3, reps: "10", restSeconds: 45 },
          { name: "Flexão inclinada", sets: 3, reps: "12", restSeconds: 45 },
          { name: "Tríceps no banco", sets: 3, reps: "12", restSeconds: 40 },
          { name: "Prancha", sets: 3, reps: "30s", restSeconds: 30 },
        ],
      },
      {
        name: "Costas + Bíceps",
        focus: "Costas e bíceps",
        estimatedDurationMin: 30,
        exercises: [
          { name: "Remada com elástico", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Superman", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Rosca com elástico", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Prancha lateral", sets: 2, reps: "20s cada lado", restSeconds: 30 },
        ],
      },
      {
        name: "Pernas",
        focus: "Quadríceps, posterior e panturrilhas",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Agachamento livre", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Afundo", sets: 3, reps: "12 cada lado", restSeconds: 45 },
          { name: "Elevação de panturrilha", sets: 3, reps: "20", restSeconds: 30 },
          { name: "Ponte com elástico", sets: 3, reps: "15", restSeconds: 40 },
        ],
      },
      {
        name: "Ombros + Core",
        focus: "Ombros e core",
        estimatedDurationMin: 30,
        exercises: [
          { name: "Elevação frontal com elástico", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Abdominal supra", sets: 3, reps: "15", restSeconds: 30 },
          { name: "Prancha", sets: 3, reps: "30s", restSeconds: 30 },
          { name: "Elevação de quadril", sets: 3, reps: "15", restSeconds: 45 },
        ],
      },
      {
        name: "Cardio + Full Body",
        focus: "Condicionamento",
        estimatedDurationMin: 30,
        exercises: [
          { name: "Polichinelo", sets: 3, reps: "40s", restSeconds: 30 },
          { name: "Corrida estacionária", sets: 3, reps: "40s", restSeconds: 30 },
          { name: "Burpee", sets: 3, reps: "10", restSeconds: 45 },
          { name: "Abdominal supra", sets: 3, reps: "15", restSeconds: 30 },
        ],
      },
    ],
  },

  // ---------- ACADEMIA ----------
  {
    name: "Full Body A/B — Academia",
    description: "Duas sessões de corpo inteiro para quem treina 2x por semana na academia.",
    location: "ACADEMIA",
    frequency: 2,
    order: 1,
    sessions: [
      {
        name: "Full Body A",
        focus: "Corpo inteiro",
        estimatedDurationMin: 45,
        exercises: [
          { name: "Agachamento com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Supino reto com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Puxada na polia", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Prancha", sets: 3, reps: "40s", restSeconds: 30 },
        ],
      },
      {
        name: "Full Body B",
        focus: "Corpo inteiro",
        estimatedDurationMin: 45,
        exercises: [
          { name: "Stiff com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Desenvolvimento com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Remada com halteres", sets: 3, reps: "12", restSeconds: 50 },
          { name: "Abdominal supra", sets: 3, reps: "15", restSeconds: 30 },
        ],
      },
    ],
  },
  {
    name: "Fundamentos na Academia",
    description: "Três sessões (superior, inferior e corpo inteiro) para quem treina 3x por semana na academia.",
    location: "ACADEMIA",
    frequency: 3,
    order: 2,
    sessions: [
      {
        name: "Superior",
        focus: "Peito, costas e braços",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Supino reto com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Puxada na polia", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Desenvolvimento com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Rosca direta com halteres", sets: 3, reps: "12", restSeconds: 45 },
          { name: "Tríceps testa", sets: 3, reps: "12", restSeconds: 45 },
          { name: "Prancha", sets: 3, reps: "40s", restSeconds: 30 },
        ],
      },
      {
        name: "Inferior",
        focus: "Pernas e glúteos",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Agachamento com halteres", sets: 4, reps: "12", restSeconds: 60 },
          { name: "Stiff com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Cadeira extensora", sets: 3, reps: "15", restSeconds: 50 },
          { name: "Coice na polia", sets: 3, reps: "15 cada lado", restSeconds: 45 },
          { name: "Elevação de panturrilha", sets: 4, reps: "20", restSeconds: 30 },
        ],
      },
      {
        name: "Corpo Inteiro",
        focus: "Corpo inteiro",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Agachamento livre", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Crucifixo com halteres", sets: 3, reps: "12", restSeconds: 50 },
          { name: "Remada com halteres", sets: 3, reps: "12", restSeconds: 50 },
          { name: "Elevação lateral com halteres", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Abdominal supra", sets: 3, reps: "15", restSeconds: 30 },
        ],
      },
    ],
  },
  {
    name: "Superior/Inferior na Academia",
    description: "Divisão superior/inferior para quem treina 4x por semana na academia.",
    location: "ACADEMIA",
    frequency: 4,
    order: 3,
    sessions: [
      {
        name: "Superior A",
        focus: "Peito, costas e ombros",
        estimatedDurationMin: 40,
        exercises: [
          { name: "Supino reto com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Puxada na polia", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Desenvolvimento com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Rosca direta com halteres", sets: 3, reps: "12", restSeconds: 45 },
          { name: "Tríceps testa", sets: 3, reps: "12", restSeconds: 45 },
        ],
      },
      {
        name: "Inferior A",
        focus: "Pernas e glúteos",
        estimatedDurationMin: 40,
        exercises: [
          { name: "Agachamento com halteres", sets: 4, reps: "12", restSeconds: 60 },
          { name: "Stiff com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Cadeira extensora", sets: 3, reps: "15", restSeconds: 50 },
          { name: "Elevação de panturrilha", sets: 4, reps: "20", restSeconds: 30 },
        ],
      },
      {
        name: "Superior B",
        focus: "Peito, costas e ombros",
        estimatedDurationMin: 40,
        exercises: [
          { name: "Crucifixo com halteres", sets: 3, reps: "12", restSeconds: 50 },
          { name: "Remada com halteres", sets: 3, reps: "12", restSeconds: 50 },
          { name: "Elevação lateral com halteres", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Tríceps testa", sets: 3, reps: "12", restSeconds: 45 },
          { name: "Rosca direta com halteres", sets: 3, reps: "12", restSeconds: 45 },
        ],
      },
      {
        name: "Inferior B",
        focus: "Pernas e glúteos",
        estimatedDurationMin: 40,
        exercises: [
          { name: "Agachamento com halteres", sets: 3, reps: "15", restSeconds: 45 },
          { name: "Coice na polia", sets: 3, reps: "15 cada lado", restSeconds: 45 },
          { name: "Cadeira extensora", sets: 3, reps: "15", restSeconds: 50 },
          { name: "Elevação de panturrilha", sets: 4, reps: "20", restSeconds: 30 },
        ],
      },
    ],
  },
  {
    name: "Divisão Regional na Academia",
    description: "Divisão por regiões musculares para quem treina 5x por semana na academia.",
    location: "ACADEMIA",
    frequency: 5,
    order: 4,
    sessions: [
      {
        name: "Peito + Tríceps",
        focus: "Peito e tríceps",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Supino reto com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Crucifixo com halteres", sets: 3, reps: "12", restSeconds: 50 },
          { name: "Tríceps testa", sets: 3, reps: "12", restSeconds: 45 },
        ],
      },
      {
        name: "Costas + Bíceps",
        focus: "Costas e bíceps",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Puxada na polia", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Remada com halteres", sets: 3, reps: "12", restSeconds: 50 },
          { name: "Rosca direta com halteres", sets: 3, reps: "12", restSeconds: 45 },
        ],
      },
      {
        name: "Pernas",
        focus: "Quadríceps, posterior e panturrilhas",
        estimatedDurationMin: 40,
        exercises: [
          { name: "Agachamento com halteres", sets: 4, reps: "12", restSeconds: 60 },
          { name: "Stiff com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Cadeira extensora", sets: 3, reps: "15", restSeconds: 50 },
          { name: "Elevação de panturrilha", sets: 4, reps: "20", restSeconds: 30 },
        ],
      },
      {
        name: "Ombros + Braços",
        focus: "Ombros e braços",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Desenvolvimento com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Elevação lateral com halteres", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Rosca direta com halteres", sets: 3, reps: "12", restSeconds: 45 },
          { name: "Tríceps testa", sets: 3, reps: "12", restSeconds: 45 },
        ],
      },
      {
        name: "Core + Cardio",
        focus: "Core e condicionamento",
        estimatedDurationMin: 30,
        exercises: [
          { name: "Abdominal supra", sets: 3, reps: "15", restSeconds: 30 },
          { name: "Prancha", sets: 3, reps: "40s", restSeconds: 30 },
          { name: "Prancha lateral", sets: 3, reps: "20s cada lado", restSeconds: 30 },
          { name: "Burpee", sets: 3, reps: "10", restSeconds: 45 },
        ],
      },
    ],
  },
  {
    name: "Push / Pull / Legs na Academia",
    description: "Divisão push/pull/legs repetida para quem treina 6x por semana na academia.",
    location: "ACADEMIA",
    frequency: 6,
    order: 5,
    sessions: [
      {
        name: "Push A",
        focus: "Peito, ombros e tríceps",
        estimatedDurationMin: 40,
        exercises: [
          { name: "Supino reto com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Desenvolvimento com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Tríceps testa", sets: 3, reps: "12", restSeconds: 45 },
        ],
      },
      {
        name: "Pull A",
        focus: "Costas e bíceps",
        estimatedDurationMin: 40,
        exercises: [
          { name: "Puxada na polia", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Remada com halteres", sets: 3, reps: "12", restSeconds: 50 },
          { name: "Rosca direta com halteres", sets: 3, reps: "12", restSeconds: 45 },
        ],
      },
      {
        name: "Legs A",
        focus: "Pernas",
        estimatedDurationMin: 40,
        exercises: [
          { name: "Agachamento com halteres", sets: 4, reps: "12", restSeconds: 60 },
          { name: "Stiff com halteres", sets: 3, reps: "12", restSeconds: 60 },
          { name: "Elevação de panturrilha", sets: 4, reps: "20", restSeconds: 30 },
        ],
      },
      {
        name: "Push B",
        focus: "Peito, ombros e tríceps",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Crucifixo com halteres", sets: 3, reps: "12", restSeconds: 50 },
          { name: "Elevação lateral com halteres", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Tríceps testa", sets: 3, reps: "12", restSeconds: 45 },
        ],
      },
      {
        name: "Pull B",
        focus: "Costas e bíceps",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Remada com halteres", sets: 3, reps: "12", restSeconds: 50 },
          { name: "Superman", sets: 3, reps: "15", restSeconds: 40 },
          { name: "Rosca direta com halteres", sets: 3, reps: "12", restSeconds: 45 },
        ],
      },
      {
        name: "Legs B",
        focus: "Pernas",
        estimatedDurationMin: 35,
        exercises: [
          { name: "Cadeira extensora", sets: 3, reps: "15", restSeconds: 50 },
          { name: "Coice na polia", sets: 3, reps: "15 cada lado", restSeconds: 45 },
          { name: "Elevação de panturrilha", sets: 4, reps: "20", restSeconds: 30 },
        ],
      },
    ],
  },
];

const MEAL_TEMPLATE = [
  {
    type: "CAFE_DA_MANHA" as MealType,
    time: "07:00",
    notes: "Ajuste horários conforme sua rotina.",
    items: [
      { name: "Ovos mexidos", quantity: "2 unidades" },
      { name: "Pão integral", quantity: "2 fatias" },
      { name: "Fruta da estação", quantity: "1 unidade" },
      { name: "Tapioca com queijo branco", quantity: "1 unidade média", isAlternative: true, alternativeGroup: 1 },
    ],
  },
  {
    type: "LANCHE_MANHA" as MealType,
    time: "10:00",
    items: [
      { name: "Iogurte natural", quantity: "1 pote" },
      { name: "Castanhas", quantity: "1 punhado" },
      { name: "Fruta", quantity: "1 unidade", isAlternative: true, alternativeGroup: 1 },
    ],
  },
  {
    type: "ALMOCO" as MealType,
    time: "12:30",
    items: [
      { name: "Arroz integral", quantity: "4 colheres de sopa" },
      { name: "Feijão", quantity: "1 concha" },
      { name: "Frango grelhado", quantity: "1 filé médio" },
      { name: "Salada de folhas e legumes", quantity: "à vontade" },
      { name: "Batata-doce", quantity: "2 colheres de sopa", isAlternative: true, alternativeGroup: 1 },
    ],
  },
  {
    type: "LANCHE_TARDE" as MealType,
    time: "15:30",
    items: [
      { name: "Vitamina de frutas com leite", quantity: "1 copo" },
      { name: "Sanduíche natural", quantity: "1 unidade", isAlternative: true, alternativeGroup: 1 },
    ],
  },
  {
    type: "JANTAR" as MealType,
    time: "19:30",
    notes: "Prefira uma refeição mais leve que o almoço.",
    items: [
      { name: "Peixe ou frango grelhado", quantity: "1 porção média" },
      { name: "Legumes refogados", quantity: "à vontade" },
      { name: "Quinoa ou arroz integral", quantity: "3 colheres de sopa" },
    ],
  },
];

async function main() {
  console.log("Populando banco de dados...");

  const passwordHash = await bcrypt.hash("TrincaFit@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@trincafit.app" },
    update: {},
    create: { name: "Administração TrincaFit", email: "admin@trincafit.app", passwordHash, role: "ADMIN" },
  });

  await prisma.user.upsert({
    where: { email: "profissional@trincafit.app" },
    update: {},
    create: { name: "Equipe TrincaFit", email: "profissional@trincafit.app", passwordHash, role: "PROFISSIONAL" },
  });

  const exerciseMap = new Map<string, string>();
  for (const ex of EXERCISES) {
    const existing = await prisma.exercise.findFirst({ where: { name: ex.name } });
    const created = existing ?? (await prisma.exercise.create({ data: ex }));
    exerciseMap.set(ex.name, created.id);
  }

  // Recria os templates de divisão do zero a cada seed: como são apenas
  // catálogo (isTemplate=true), isso não afeta os planos já clonados para
  // usuários (isTemplate=false, linhas independentes).
  await prisma.workoutPlan.deleteMany({ where: { isTemplate: true } });

  for (const template of SPLIT_TEMPLATES) {
    if (template.sessions.length !== template.frequency) {
      throw new Error(
        `Template "${template.name}" tem ${template.sessions.length} sessões, mas frequency=${template.frequency}. Elas precisam ser iguais.`,
      );
    }

    await prisma.workoutPlan.create({
      data: {
        userId: admin.id,
        name: template.name,
        description: template.description,
        location: template.location,
        level: "INICIANTE",
        frequency: template.frequency,
        order: template.order,
        isTemplate: true,
        workouts: {
          create: template.sessions.map((session, sessionIdx) => ({
            name: session.name,
            order: sessionIdx + 1,
            focus: session.focus,
            level: "INICIANTE",
            estimatedDurationMin: session.estimatedDurationMin,
            exercises: {
              create: session.exercises.map((e, idx) => ({
                exerciseId: exerciseMap.get(e.name)!,
                order: idx + 1,
                sets: e.sets,
                reps: e.reps,
                restSeconds: e.restSeconds,
              })),
            },
          })),
        },
      },
    });
  }

  const existingMealPlan = await prisma.mealPlan.findFirst({ where: { name: "Estrutura Alimentar Padrão", isTemplate: true } });
  if (!existingMealPlan) {
    await prisma.mealPlan.create({
      data: {
        userId: admin.id,
        name: "Estrutura Alimentar Padrão",
        isTemplate: true,
        meals: {
          create: MEAL_TEMPLATE.map((m) => ({
            type: m.type,
            time: m.time,
            notes: m.notes,
            foodItems: {
              create: m.items.map((i) => ({
                name: i.name,
                quantity: i.quantity,
                isAlternative: i.isAlternative ?? false,
                alternativeGroup: i.alternativeGroup,
              })),
            },
          })),
        },
      },
    });
  }

  console.log("Seed concluído.");
  console.log("Login admin: admin@trincafit.app / TrincaFit@123");
  console.log("Login profissional: profissional@trincafit.app / TrincaFit@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
