import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting database seed...');

  // Create demo user
  const hashedPassword = await bcrypt.hash('demo123', 10);

  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      username: 'demo',
      passwordHash: hashedPassword,
      firstName: 'Demo',
      lastName: 'User',
      settings: {
        create: {
          theme: 'system',
          language: 'en',
          notifications: true,
        },
      },
    },
  });

  console.log('✓ Created demo user:', user.email);
  console.log('  Demo credentials: demo@example.com / demo123');

  // Create default exercises
  console.log('\nCreating default exercises...');

  const exercises = [
    {
      name: 'Burpees',
      description: 'Full body exercise that combines a squat, plank, and jump',
      durationType: 'time',
      duration: 30,
      restAfter: 30,
      prepTime: 5,
      category: 'cardio',
      difficulty: 'hard',
      tags: ['full-body', 'cardio', 'high-intensity'],
    },
    {
      name: 'Squats',
      description: 'Lower body exercise targeting quads, hamstrings, and glutes',
      durationType: 'time',
      duration: 45,
      restAfter: 30,
      prepTime: 5,
      category: 'strength',
      difficulty: 'medium',
      tags: ['legs', 'strength', 'lower-body'],
    },
    {
      name: 'Push-ups',
      description: 'Upper body exercise targeting chest, shoulders, and triceps',
      durationType: 'time',
      duration: 30,
      restAfter: 30,
      prepTime: 5,
      category: 'strength',
      difficulty: 'medium',
      tags: ['upper-body', 'strength', 'chest'],
    },
    {
      name: 'Plank',
      description: 'Core stabilization exercise holding a push-up position',
      durationType: 'time',
      duration: 45,
      restAfter: 30,
      prepTime: 5,
      category: 'strength',
      difficulty: 'medium',
      tags: ['core', 'strength', 'stability'],
    },
    {
      name: 'Jumping Jacks',
      description: 'Cardio exercise with jumping and arm movements',
      durationType: 'time',
      duration: 30,
      restAfter: 20,
      prepTime: 5,
      category: 'cardio',
      difficulty: 'easy',
      tags: ['cardio', 'warm-up', 'full-body'],
    },
    {
      name: 'Lunges',
      description: 'Lower body exercise alternating legs in a forward stepping motion',
      durationType: 'time',
      duration: 45,
      restAfter: 30,
      prepTime: 5,
      category: 'strength',
      difficulty: 'medium',
      tags: ['legs', 'strength', 'lower-body'],
    },
    {
      name: 'Mountain Climbers',
      description: 'Dynamic exercise alternating knee drives in plank position',
      durationType: 'time',
      duration: 30,
      restAfter: 30,
      prepTime: 5,
      category: 'cardio',
      difficulty: 'hard',
      tags: ['cardio', 'core', 'high-intensity'],
    },
    {
      name: 'High Knees',
      description: 'Cardio exercise running in place with high knee lifts',
      durationType: 'time',
      duration: 30,
      restAfter: 20,
      prepTime: 5,
      category: 'cardio',
      difficulty: 'medium',
      tags: ['cardio', 'legs', 'warm-up'],
    },
    {
      name: 'Russian Twists',
      description: 'Core exercise with rotational movement',
      durationType: 'time',
      duration: 45,
      restAfter: 30,
      prepTime: 5,
      category: 'strength',
      difficulty: 'medium',
      tags: ['core', 'strength', 'obliques'],
    },
    {
      name: 'Bicycle Crunches',
      description: 'Core exercise with alternating elbow-to-knee movements',
      durationType: 'time',
      duration: 45,
      restAfter: 30,
      prepTime: 5,
      category: 'strength',
      difficulty: 'medium',
      tags: ['core', 'strength', 'abs'],
    },
    {
      name: 'Side Plank',
      description: 'Core stabilization exercise on one side',
      durationType: 'time',
      duration: 30,
      restAfter: 30,
      prepTime: 5,
      category: 'strength',
      difficulty: 'medium',
      tags: ['core', 'strength', 'stability'],
    },
    {
      name: 'Tricep Dips',
      description: 'Upper body exercise targeting triceps using a chair or bench',
      durationType: 'time',
      duration: 30,
      restAfter: 30,
      prepTime: 5,
      category: 'strength',
      difficulty: 'medium',
      tags: ['upper-body', 'strength', 'triceps'],
    },
    {
      name: 'Wall Sit',
      description: 'Isometric lower body exercise holding a seated position against a wall',
      durationType: 'time',
      duration: 45,
      restAfter: 30,
      prepTime: 5,
      category: 'strength',
      difficulty: 'hard',
      tags: ['legs', 'strength', 'endurance'],
    },
    {
      name: 'Butt Kicks',
      description: 'Cardio exercise running in place kicking heels to glutes',
      durationType: 'time',
      duration: 30,
      restAfter: 20,
      prepTime: 5,
      category: 'cardio',
      difficulty: 'easy',
      tags: ['cardio', 'legs', 'warm-up'],
    },
    {
      name: 'Child Pose',
      description: 'Relaxing stretch for back and hips',
      durationType: 'time',
      duration: 60,
      restAfter: 10,
      prepTime: 5,
      category: 'stretching',
      difficulty: 'easy',
      tags: ['stretching', 'recovery', 'flexibility'],
    },
  ];

  const createdExercises = [];
  for (const exercise of exercises) {
    const created = await prisma.exercise.upsert({
      where: { id: exercise.name.toLowerCase().replace(/\s+/g, '-') || 'temp-id' },
      update: {},
      create: {
        ...exercise,
        isDefault: true,
        userId: null,
      },
    });
    createdExercises.push(created);
    console.log(`  ✓ ${created.name}`);
  }

  console.log(`\n✓ Created ${createdExercises.length} default exercises`);

  // Create default workouts
  console.log('\nCreating default workouts...');

  // Workout 1: Morning HIIT
  const morningHiit = await prisma.workout.create({
    data: {
      name: 'Morning HIIT',
      description: 'Quick high-intensity interval training to start your day',
      rounds: 3,
      restBetweenRounds: 60,
      prepTime: 10,
      totalDuration: 900, // 15 minutes
      isDefault: true,
      userId: null,
      workoutExercises: {
        create: [
          {
            exerciseId: createdExercises.find((e) => e.name === 'Jumping Jacks')!.id,
            order: 1,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Burpees')!.id,
            order: 2,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'High Knees')!.id,
            order: 3,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Mountain Climbers')!.id,
            order: 4,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Squats')!.id,
            order: 5,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Plank')!.id,
            order: 6,
          },
        ],
      },
    },
  });
  console.log(`  ✓ ${morningHiit.name} (${morningHiit.rounds} rounds, 6 exercises)`);

  // Workout 2: Full Body Blast
  const fullBodyBlast = await prisma.workout.create({
    data: {
      name: 'Full Body Blast',
      description: 'Complete workout targeting all major muscle groups',
      rounds: 2,
      restBetweenRounds: 90,
      prepTime: 10,
      totalDuration: 1200, // 20 minutes
      isDefault: true,
      userId: null,
      workoutExercises: {
        create: [
          {
            exerciseId: createdExercises.find((e) => e.name === 'Jumping Jacks')!.id,
            order: 1,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Push-ups')!.id,
            order: 2,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Squats')!.id,
            order: 3,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Plank')!.id,
            order: 4,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Lunges')!.id,
            order: 5,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Russian Twists')!.id,
            order: 6,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Tricep Dips')!.id,
            order: 7,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Child Pose')!.id,
            order: 8,
          },
        ],
      },
    },
  });
  console.log(`  ✓ ${fullBodyBlast.name} (${fullBodyBlast.rounds} rounds, 8 exercises)`);

  // Workout 3: Cardio Burner
  const cardioBurner = await prisma.workout.create({
    data: {
      name: 'Cardio Burner',
      description: 'High-intensity cardio workout to torch calories',
      rounds: 4,
      restBetweenRounds: 45,
      prepTime: 10,
      totalDuration: 720, // 12 minutes
      isDefault: true,
      userId: null,
      workoutExercises: {
        create: [
          {
            exerciseId: createdExercises.find((e) => e.name === 'High Knees')!.id,
            order: 1,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Burpees')!.id,
            order: 2,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Mountain Climbers')!.id,
            order: 3,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Butt Kicks')!.id,
            order: 4,
          },
          {
            exerciseId: createdExercises.find((e) => e.name === 'Jumping Jacks')!.id,
            order: 5,
          },
        ],
      },
    },
  });
  console.log(`  ✓ ${cardioBurner.name} (${cardioBurner.rounds} rounds, 5 exercises)`);

  console.log('\n✓ Created 3 default workouts');
  console.log('\n🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
