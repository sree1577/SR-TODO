// Demo data seeding script
const seedDemoData = () => {
  // Create demo users
  const demoUsers = [
    {
      id: "admin-1",
      email: "admin@demo.com",
      password: "admin123",
      name: "Admin User",
      role: "admin",
      createdAt: new Date(),
    },
    {
      id: "user-1",
      email: "user@demo.com",
      password: "user123",
      name: "Demo User",
      role: "user",
      createdAt: new Date(),
    },
    {
      id: "user-2",
      email: "john@demo.com",
      password: "john123",
      name: "John Doe",
      role: "user",
      createdAt: new Date(),
    },
  ]

  // Create demo tasks
  const demoTasks = [
    {
      id: "task-1",
      title: "Complete project proposal",
      description: "Finish the Q4 project proposal for the marketing campaign",
      completed: false,
      priority: "high",
      dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      tags: ["work", "urgent"],
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: "user-1",
      timerDuration: 60,
    },
    {
      id: "task-2",
      title: "Buy groceries",
      description: "Get milk, bread, eggs, and vegetables",
      completed: true,
      priority: "medium",
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
      tags: ["personal", "shopping"],
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      updatedAt: new Date(),
      userId: "user-1",
    },
    {
      id: "task-3",
      title: "Team meeting preparation",
      description: "Prepare slides and agenda for Monday team meeting",
      completed: false,
      priority: "medium",
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      tags: ["work", "meeting"],
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: "user-2",
      timerDuration: 30,
    },
    {
      id: "task-4",
      title: "Exercise routine",
      description: "30 minutes cardio and strength training",
      completed: false,
      priority: "low",
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // 1 day from now
      tags: ["personal", "health"],
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: "user-2",
      timerDuration: 45,
    },
    {
      id: "task-5",
      title: "Review code changes",
      description: "Review pull requests from the development team",
      completed: false,
      priority: "high",
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago (overdue)
      tags: ["work", "code-review"],
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      updatedAt: new Date(),
      userId: "user-1",
      timerDuration: 90,
    },
    {
      id: "task-6",
      title: "Plan weekend trip",
      description: "Research destinations and book accommodation",
      completed: false,
      priority: "low",
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      tags: ["personal", "travel"],
      createdAt: new Date(),
      updatedAt: new Date(),
      userId: "user-2",
    },
  ]

  // Save to localStorage
  localStorage.setItem("users", JSON.stringify(demoUsers))
  localStorage.setItem("todo-tasks", JSON.stringify(demoTasks))

  console.log("Demo data seeded successfully!")
  console.log("Demo credentials:")
  console.log("Admin: admin@demo.com / admin123")
  console.log("User: user@demo.com / user123")
  console.log("User: john@demo.com / john123")
}

// Run the seeding function
seedDemoData()
