import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFitness } from "../context/FitnessContext";

const UNLOCK_ALL = false;

const PHOTO_BASE =
  "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/";

const GOALS = {
  lose: {
    title: "Lose Weight", emoji: "🔥", desc: "Burn fat with short rests", rest: 10, show: "jumpingjack",
    image: "",
  },
  gain: {
    title: "Gain Weight", emoji: "💪", desc: "Build muscle with longer rests", rest: 30, show: "pushup",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQvdd0npJ7oI_Rx7Qbz2VSh72u_Qfh8by3CQqxZOkoOrw&s=10",
  },
  maintain: {
    title: "Maintain Weight", emoji: "⚖️", desc: "Stay fit and active", rest: 20, show: "squat",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRpKXk6R6ebeRiMHgT_jgLvrDrVfC95YdtHoCx0ulVlUA&s=10",
  },
};

const CATEGORIES = {
  full: {
    title: "Full Body", emoji: "🏃", desc: "A workout for your whole body", show: "burpee",
    image: "",
  },
  upper: {
    title: "Upper Body", emoji: "🏋️", desc: "Arms, chest, shoulders and back", show: "pushup",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQYefxY7xytZwcuTOiPZH2PVymSeKsGKyA51gIyAolL5Q&s=10",
  },
  lower: {
    title: "Lower Body", emoji: "🦵", desc: "Legs and glutes", show: "squat",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSQKsbvFNOv2l0GWpIpqsOHx3QD0o_pX3p3X4IBRLgtUQ&s=10",
  },
  yoga: {
    title: "Yoga", emoji: "🧘", desc: "Flexibility and calm", show: "cobra",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTwH9PuzCHMZ9pLVcGR0_S60xZALw7quSme7c-FH4FFzQ&s=10",
  },
  stretch: {
    title: "Stretching", emoji: "🤸", desc: "Loosen up your body", show: "butterfly",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSd7CC5Xk-poKj6PNlx7a0GvDmPiQecdaiotzCJlcJbFQ&s=10",
  },
};

const EXERCISES = {
  jumpingjack: {
    name: "Jumping Jacks", emoji: "🤾", type: "time", amount: 40, muscle: "Full Body",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8dnsKYZQP6XOaCCVJneIgY9DKE-dvdm5YVI5dvXDPqQ&s=10",
    photos: ["Jumping_Jacks", "Butterfly_Jumping_Jack"],
    steps: ["Stand with feet together and arms down", "Jump your feet apart and raise your arms overhead", "Jump back to the start and repeat"],
  },
  highknees: {
    name: "High Knees", emoji: "🏃", type: "time", amount: 30, muscle: "Core, Cardio",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7p36Aww830G7BVLPzB0asN8RignwvqYSHpPV9i80g-g&s=10",
    photos: ["High_Knees", "Skating"],
    steps: ["Stand up straight", "Run in place, lifting your knees to hip height", "Pump your arms as you go"],
  },
  burpee: {
    name: "Burpees", emoji: "⚡", type: "reps", amount: 10, muscle: "Full Body",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxp_tv71Imgwpqow3rHfLx0GUE0DoDCBDu4oZuVxfSeA&s=10",
    photos: ["Burpee", "Burpees"],
    steps: ["Squat down and place your hands on the floor", "Jump your feet back into a plank", "Jump your feet in and leap up"],
  },
  mountainclimber: {
    name: "Mountain Climbers", emoji: "⛰️", type: "time", amount: 30, muscle: "Core",
    image: "",
    photos: ["Mountain_Climbers"],
    steps: ["Get into a plank position", "Drive your knees to your chest one at a time", "Keep your hips low"],
  },
  jumpsquat: {
    name: "Jump Squats", emoji: "🦘", type: "reps", amount: 10, muscle: "Legs",
    image: "",
    photos: ["Freehand_Jump_Squat", "Jump_Squat"],
    steps: ["Lower into a squat", "Explode upward into a jump", "Land softly"],
  },
  squat: {
    name: "Squats", emoji: "🍑", type: "reps", amount: 15, muscle: "Quads, Glutes",
    image: "https://assets.vogue.in/photos/5f645595705e820dfee8dfd2/2:3/w_2560%2Cc_limit/squat%2520fitness%2520exercise.jpg",
    photos: ["Bodyweight_Squat"],
    steps: ["Place your feet shoulder-width apart", "Sit your hips back as if sitting on a chair", "Press through your heels to stand"],
  },
  pushup: {
    name: "Push Ups", emoji: "💥", type: "reps", amount: 10, muscle: "Chest, Arms",
    image: "",
    photos: ["Pushups", "Push-Up"],
    steps: ["Place your hands slightly wider than your shoulders", "Lower your chest close to the floor", "Push back up with a straight back"],
  },
  kneepushup: {
    name: "Knee Push Ups", emoji: "🙌", type: "reps", amount: 12, muscle: "Chest, Triceps",
    image: "",
    photos: ["Incline_Push-Up", "Pushups"],
    steps: ["Get on your knees", "Lower your chest down", "Push back up"],
  },
  tricepdip: {
    name: "Tricep Dips", emoji: "🪑", type: "reps", amount: 10, muscle: "Triceps",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqJ_vbEWEqiz-cXwPVfrlfZDDcA5QkrKcVJwX7OEiRvQ&s=10",
    photos: ["Bench_Dips", "Dips_-_Triceps_Version"],
    steps: ["Place your hands on the edge of a chair", "Bend your elbows to 90 degrees and lower down", "Press up with your arms"],
  },
  plank: {
    name: "Plank", emoji: "🧱", type: "time", amount: 30, muscle: "Core",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTsv-geFen_Ph9DvtxP2P0scu81_Nti2VUL_o4aqkJwMA&s=10",
    photos: ["Plank"],
    steps: ["Rest your forearms on the floor", "Keep a straight line from head to heels", "Tighten your abs and keep breathing"],
  },
  highplank: {
    name: "High Plank", emoji: "🪵", type: "time", amount: 30, muscle: "Core, Arms",
    image: "",
    photos: ["Plank", "Pushups"],
    steps: ["Place your hands under your shoulders", "Keep your body in a straight line", "Tighten your abs and hold"],
  },
  jabcross: {
    name: "Jab-Cross", emoji: "🥊", type: "reps", amount: 20, muscle: "Shoulders, Core",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQbpeEu1qtJirVzezye5rkpYbutM7XH0AFVJ_cQNIFuRg&s=10",
    photos: ["Shadow_Boxing"],
    steps: ["Stand in a boxing stance", "Throw a jab with one hand, then a cross with the other", "Rotate your hips"],
  },
  armcircles: {
    name: "Arm Circles", emoji: "🔄", type: "time", amount: 30, muscle: "Shoulders",
    image: "",
    photos: ["Arm_Circles"],
    steps: ["Extend your arms out to the sides", "Make small circles", "Then make big circles, then reverse"],
  },
  superman: {
    name: "Superman", emoji: "🦸", type: "reps", amount: 12, muscle: "Lower Back",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQBVX0z9Dccd5UB6pdlbcf7WAnEtiZaAmecGQfHZuWFSQ&s=10",
    photos: ["Superman"],
    steps: ["Lie face down", "Lift your arms, chest and legs off the floor", "Hold for 1 second, then lower"],
  },
  reverselunge: {
    name: "Reverse Lunges", emoji: "🚶", type: "reps", amount: 12, muscle: "Quads, Glutes",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4FUCzYcxmMMwBnn8W12HyZES0FnS8WRqPdlqk3Vqeew&s=10",
    photos: ["Bodyweight_Walking_Lunge", "Bodyweight_Lunge"],
    steps: ["Step one foot back", "Bend both knees to 90 degrees", "Return to standing and switch legs"],
  },
  sumosquat: {
    name: "Sumo Squats", emoji: "🤼", type: "reps", amount: 12, muscle: "Inner Thighs",
    image: "",
    photos: ["Plie_Dumbbell_Squat", "Bodyweight_Squat"],
    steps: ["Take a wide stance with toes pointing out", "Lower straight down", "Squeeze your glutes as you stand"],
  },
  wallsit: {
    name: "Wall Sit", emoji: "🧱", type: "time", amount: 40, muscle: "Quads",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQk_82fZ84Mo9MPlpHmtKpjcPSSz-1OCCKHtvg_eFXwqQ&s=10",
    photos: ["Wall_Sit", "Bodyweight_Squat"],
    steps: ["Lean your back against a wall", "Slide down until your knees are at 90 degrees", "Hold, keeping your hands off your thighs"],
  },
  calfraise: {
    name: "Calf Raises", emoji: "🦶", type: "reps", amount: 20, muscle: "Calves",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyPjTApjekVuhsDeKk8LimRqulYs6kw8DT7vUpQ3AP-w&s=10",
    photos: ["Standing_Calf_Raises"],
    steps: ["Stand up straight", "Rise up onto your toes", "Lower slowly"],
  },
  glutebridge: {
    name: "Glute Bridges", emoji: "🌉", type: "reps", amount: 15, muscle: "Glutes",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTyu1jduDlWELLj8w0WZGAKP0Vg48WCJH7blRqssCzB5Q&s=10",
    photos: ["Butt_Lift_Bridge", "Barbell_Glute_Bridge"],
    steps: ["Lie on your back with knees bent", "Lift your hips up", "Squeeze your glutes, then lower"],
  },
  bicyclecrunch: {
    name: "Bicycle Crunches", emoji: "🚴", type: "reps", amount: 20, muscle: "Abs",
    image: "",
    photos: ["Air_Bike"],
    steps: ["Lie on your back with hands behind your head", "Bring each elbow to the opposite knee", "Move as if pedaling a bike"],
  },
  legraise: {
    name: "Leg Raises", emoji: "🦿", type: "reps", amount: 12, muscle: "Lower Abs",
    image: "",
    photos: ["Flat_Bench_Lying_Leg_Raise"],
    steps: ["Lie on your back", "Raise your straight legs to 90 degrees", "Lower them slowly"],
  },
  russiantwist: {
    name: "Russian Twists", emoji: "🌀", type: "reps", amount: 20, muscle: "Obliques",
    image: "",
    photos: ["Russian_Twist"],
    steps: ["Sit with knees bent and lean back slightly", "Twist your torso left and right", "Keep your chest lifted"],
  },
  childpose: {
    name: "Child's Pose", emoji: "🛐", type: "time", amount: 30, muscle: "Back, Hips",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4CLrq7CB5nIzX_2SetE73NwqGjqJW9GVtHENHQfK9IA&s=10",
    photos: ["Childs_Pose"],
    steps: ["Kneel on the floor", "Stretch your arms forward and lower your forehead", "Breathe deeply"],
  },
  catcow: {
    name: "Cat-Cow", emoji: "🐄", type: "time", amount: 40, muscle: "Spine",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfB5uvUW3GTpaQA0npCQcRsgooGsQloU-_tmjQBoaGxw&s=10",
    photos: ["Cat_Stretch"],
    steps: ["Get on your hands and knees", "Inhale and drop your belly down", "Exhale and round your back up"],
  },
  downdog: {
    name: "Downward Dog", emoji: "🐕", type: "time", amount: 30, muscle: "Shoulders, Hamstrings",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvf3RaMCGpBbAK2ToICKkmFBaXpQ7r0CoichkyQkSBBw&s=10",
    photos: ["Downward_Facing_Dog", "Cat_Stretch"],
    steps: ["Lift your hips up and back", "Press your chest toward your thighs", "Keep your head between your arms"],
  },
  warrior2: {
    name: "Warrior II", emoji: "⚔️", type: "time", amount: 30, muscle: "Legs, Hips",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSARGV3uN8HKuTCxyqKkNvnxmIyGKhIJ6unTLgHZXDyeg&s=10",
    photos: ["Warrior_II", "Bodyweight_Walking_Lunge"],
    steps: ["Take a wide stance and bend your front knee", "Extend your arms to shoulder height", "Gaze forward and hold"],
  },
  cobra: {
    name: "Cobra Pose", emoji: "🐍", type: "time", amount: 30, muscle: "Back",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQSej5aarp2sOmS7VwQV4mlPru9qy63vM5Vc75AKFeLZg&s=10",
    photos: ["Cobra"],
    steps: ["Lie face down with hands under your shoulders", "Lift your chest up", "Keep your hips on the floor"],
  },
  treepose: {
    name: "Tree Pose", emoji: "🌳", type: "time", amount: 40, muscle: "Balance",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBb4NxENqFbQhoPmWKXWzIbknyhPhUIjTrnQ1c2bBF6g&s=10",
    photos: ["Tree_Pose", "Quad_Stretch"],
    steps: ["Stand on one leg", "Place the other foot on your inner thigh", "Join your hands and focus on one spot"],
  },
  deepbreath: {
    name: "Deep Breathing", emoji: "🌬️", type: "time", amount: 60, muscle: "Mind",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSos7-cMOqVVTp_v7jjPBdG4qYg97wWsX_1D44FuAjYkg&s=10",
    photos: ["Childs_Pose"],
    steps: ["Sit comfortably", "Inhale through your nose for a count of 4", "Exhale slowly for a count of 6"],
  },
  savasana: {
    name: "Savasana", emoji: "😌", type: "time", amount: 90, muscle: "Relax",
    image: "https://cdn.yogajournal.com/wp-content/uploads/2021/10/Savasana-Pose_Andrew-Clark_SQ.jpeg",
    photos: ["Lying_Hip_Internal_Rotation", "Childs_Pose"],
    steps: ["Lie on your back", "Let your whole body relax", "Focus on your breathing"],
  },
  neckroll: {
    name: "Neck Rolls", emoji: "🙆", type: "time", amount: 20, muscle: "Neck",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQh_55O1Axd6nvwiwGTRdNraWtAl99-RmDeXRYLgM_BnA&s=10",
    photos: ["Side_Neck_Stretch", "Neck_Stretch"],
    steps: ["Sit up straight", "Slowly roll your neck", "Then roll the other way"],
  },
  shoulderstretch: {
    name: "Shoulder Stretch", emoji: "🫱", type: "time", amount: 30, muscle: "Shoulders",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQArI-gpPDdvDqihR5l9lWyjJCcACEosygscdxeCjYPCA&s=10",
    photos: ["Shoulder_Stretch", "Arm_Circles"],
    steps: ["Bring one arm across your chest", "Press it in with your other hand", "Then switch sides"],
  },
  hamstringstretch: {
    name: "Hamstring Stretch", emoji: "🧎", type: "time", amount: 30, muscle: "Hamstrings",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQZ49rTuEZeGEZ4i2ushu3e9d4BpSf4mcsZl44mRxLhYw&s=10",
    photos: ["Seated_Floor_Hamstring_Stretch", "Standing_Hamstring_and_Calf_Stretch"],
    steps: ["Sit with one leg straight", "Hinge forward from your hips", "Reach for your toes"],
  },
  quadstretch: {
    name: "Quad Stretch", emoji: "🦩", type: "time", amount: 30, muscle: "Quads",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRR-PnJispG9nentDWJLJrchVfKv-ABV-IfMAZjUsTrpA&s=10",
    photos: ["Quad_Stretch", "Standing_Quad_Stretch"],
    steps: ["Stand up straight", "Hold one foot behind you", "Pull your heel toward your glutes"],
  },
  butterfly: {
    name: "Butterfly Stretch", emoji: "🦋", type: "time", amount: 30, muscle: "Inner Thighs",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRncSP7FKyG-zhy3Rx_UJAaV8Oko-7pOQhfhq1pwBOyCw&s=10",
    photos: ["Butterfly", "Groin_and_Back_Stretch"],
    steps: ["Sit with the soles of your feet together", "Hold your feet and sit tall", "Gently press your knees down"],
  },
  hipcircles: {
    name: "Hip Circles", emoji: "⭕", type: "time", amount: 30, muscle: "Hips",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQL-ZwNNJtRHoP-vj65KFv9iT-wGLgJ-eDWg0L14HEccg&s=10",
    photos: ["Standing_Hip_Circles", "Bodyweight_Squat"],
    steps: ["Place your hands on your hips", "Make big circles with your hips", "Switch direction halfway"],
  },
};

const WORKOUTS = [
  { id: "fb1", category: "full", goals: ["lose"], title: "Fat Burn HIIT", emoji: "🔥", duration: 25, calories: 320, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHhQY8twlKKBI-Vj5Ic7_dL7pxChHtH2mOHBFxYlnQwg&s=10", plan: ["jumpingjack", "highknees", "burpee", "mountainclimber", "jumpsquat"] },
  { id: "fb2", category: "full", goals: ["gain", "maintain"], title: "Strength Builder", emoji: "💪", duration: 30, calories: 250, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTJ72XaQeCEge-R1n3KvcEFAZwyFd7eWDvRNGs2saGvSw&s=10", plan: ["squat", "pushup", "reverselunge", "glutebridge", "plank"] },
  { id: "fb3", category: "full", goals: ["maintain", "lose"], title: "Daily Balance", emoji: "⚖️", duration: 20, calories: 200, image: "https://i.pinimg.com/736x/26/c5/bf/26c5bfd6ae25bc50c0c6b677b5e15e8e.jpg", plan: ["squat", "kneepushup", "glutebridge", "plank", "jumpingjack"] },
  { id: "fb4", category: "full", goals: ["lose", "gain", "maintain"], title: "10 Min Express", emoji: "⏱️", duration: 10, calories: 110, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcllaL1N6E9J7DFwpzhx8UewihFE67f00S-uZCYf3c0w&s=10", plan: ["jumpingjack", "squat", "pushup", "mountainclimber", "plank"] },
  { id: "ub1", category: "upper", goals: ["lose", "maintain"], title: "Boxing Fitness", emoji: "🥊", duration: 25, calories: 280, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTA3xy5K_G4nGpPSQhYYqMQyJNLGceHB_Ec3pQudVGeIg&s=10", plan: ["jabcross", "highknees", "jabcross", "armcircles"] },
  { id: "ub2", category: "upper", goals: ["gain", "maintain"], title: "Push Day", emoji: "💥", duration: 20, calories: 200, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQKwQtgAtW8MKEsoIK7_kMQbRrk6VIziZf_FYJG9KBLvQ&s", plan: ["pushup", "kneepushup", "tricepdip", "highplank"] },
  { id: "ub3", category: "upper", goals: ["lose", "gain", "maintain"], title: "Toned Arms", emoji: "💪", duration: 15, calories: 120, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4ZQ__7N4dtS8eKnbBq2qD9vZX9byScgmUbmEyXF6slw&s", plan: ["tricepdip", "kneepushup", "armcircles", "superman"] },
  { id: "lb1", category: "lower", goals: ["lose"], title: "Thigh Fat Burn", emoji: "🔥", duration: 25, calories: 260, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTWhlnnn-CwR9T_DrGXiKKrl8-C6IbYytcCh8uI8Dgxjg&s=10", plan: ["sumosquat", "jumpsquat", "wallsit", "calfraise"] },
  { id: "lb2", category: "lower", goals: ["gain", "maintain"], title: "Leg Day", emoji: "🦵", duration: 30, calories: 270, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR08CeC6kjtmNL9THFnrnjTO7qPFl_PQDHPatQ5AjrxOg&s=10", plan: ["squat", "reverselunge", "glutebridge", "calfraise"] },
  { id: "lb3", category: "lower", goals: ["lose", "gain", "maintain"], title: "Glute Tone", emoji: "🍑", duration: 20, calories: 170, image: "https://i.pinimg.com/736x/70/da/c4/70dac4168af4dde08323dd57f567d3e8.jpg", plan: ["glutebridge", "sumosquat", "reverselunge", "calfraise"] },
  { id: "yg1", category: "yoga", goals: ["lose", "gain", "maintain"], title: "Morning Yoga Flow", emoji: "🌅", duration: 20, calories: 120, image: "", plan: ["childpose", "catcow", "downdog", "warrior2", "cobra"] },
  { id: "yg2", category: "yoga", goals: ["maintain", "gain"], title: "Mindful Yoga", emoji: "🍃", duration: 20, calories: 90, image: "", plan: ["deepbreath", "catcow", "childpose", "savasana"] },
  { id: "yg3", category: "yoga", goals: ["lose", "maintain"], title: "Balance & Focus", emoji: "🌳", duration: 15, calories: 100, image: "", plan: ["treepose", "warrior2", "treepose", "childpose"] },
  { id: "st1", category: "stretch", goals: ["lose", "gain", "maintain"], title: "Full Body Stretch", emoji: "🤸", duration: 15, calories: 80, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSq0DvwY6738rPCmx3DfOavryMWgOzbPjlTBBpkuj0_Sw&s=10", plan: ["neckroll", "shoulderstretch", "hamstringstretch", "quadstretch", "butterfly"] },
  { id: "st2", category: "stretch", goals: ["lose", "gain", "maintain"], title: "Bedtime Stretch", emoji: "🌙", duration: 10, calories: 45, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQqlO_WZR9g4j1O_zqG-nsa0hSxrBNvOOAg47MfkQb_NA&s=10", plan: ["neckroll", "catcow", "childpose", "butterfly", "savasana"] },
  { id: "st3", category: "stretch", goals: ["lose", "gain", "maintain"], title: "Hips & Legs Release", emoji: "🦋", duration: 12, calories: 60, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbT5wo69aQbkUKEeHZRKuu58kJiuzX6uYf9ptBdPmShg&s=10", plan: ["quadstretch", "hamstringstretch", "butterfly", "hipcircles"] },
];

const CHALLENGES = [
  { id: "ch-mon", day: "Mon", title: "Full Body Kickstart", emoji: "⚡", level: "Easy", points: 50, duration: 12, calories: 110, plan: ["jumpingjack", "squat", "pushup", "glutebridge", "plank"] },
  { id: "ch-tue", day: "Tue", title: "Cardio Inferno", emoji: "🔥", level: "Medium", points: 60, duration: 12, calories: 150, plan: ["highknees", "mountainclimber", "jumpsquat", "burpee"] },
  { id: "ch-wed", day: "Wed", title: "Strength Surge", emoji: "💪", level: "Medium", points: 60, duration: 15, calories: 150, plan: ["squat", "pushup", "reverselunge", "superman", "plank"] },
  { id: "ch-thu", day: "Thu", title: "Core & Burn", emoji: "🎯", level: "Medium", points: 65, duration: 14, calories: 140, plan: ["bicyclecrunch", "russiantwist", "legraise", "mountainclimber", "plank"] },
  { id: "ch-fri", day: "Fri", title: "Leg Fire", emoji: "🦵", level: "Hard", points: 75, duration: 16, calories: 190, plan: ["jumpsquat", "sumosquat", "wallsit", "pushup", "burpee"] },
  { id: "ch-sat", day: "Sat", title: "Total Body HIIT", emoji: "🚀", level: "Hard", points: 90, duration: 18, calories: 240, plan: ["jumpingjack", "burpee", "mountainclimber", "jumpsquat", "highknees"] },
  { id: "ch-sun", day: "Sun", title: "Active Recovery", emoji: "🍃", level: "Easy", points: 40, duration: 12, calories: 70, plan: ["catcow", "downdog", "childpose", "savasana"] },
].map((c) => ({ ...c, challenge: true }));

const ACHIEVEMENTS = [
  { id: "first", emoji: "🌱", title: "First Step", desc: "Complete your first workout", check: (s) => s.workoutCount >= 1 },
  { id: "w5", emoji: "🔥", title: "Getting Consistent", desc: "Complete 5 workouts", check: (s) => s.workoutCount >= 5 },
  { id: "w15", emoji: "🏅", title: "Fitness Fanatic", desc: "Complete 15 workouts", check: (s) => s.workoutCount >= 15 },
  { id: "m30", emoji: "⏰", title: "Half Hour Hero", desc: "Train for 30 minutes in total", check: (s) => s.workoutMinutes >= 30 },
  { id: "c500", emoji: "⚡", title: "Calorie Crusher", desc: "Burn 500 kcal in total", check: (s) => s.workoutCalories >= 500 },
  { id: "ch1", emoji: "🏆", title: "Challenger", desc: "Complete one daily challenge", check: (s) => s.challengeCount >= 1 },
  { id: "pts200", emoji: "💎", title: "Point Collector", desc: "Earn 200 points", check: (s) => s.points >= 200 },
  { id: "explorer", emoji: "🧭", title: "Explorer", desc: "Try all 5 categories", check: (s) => s.categoriesTried.length >= 5 },
];

function formatTime(total) {
  const t = Math.max(0, total);
  const m = String(Math.floor(t / 60)).padStart(2, "0");
  const s = String(t % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function getDayIndex() {
  return (new Date().getDay() + 6) % 7;
}

function getWeekKey() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - getDayIndex()).toDateString();
}

function amountText(ex) {
  return ex.type === "time" ? `${ex.amount}s` : `× ${ex.amount}`;
}

function Pic({ exKey, image, big, zoom }) {
  const ex = EXERCISES[exKey];
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);

  const customImage = image || ex.image;
  const sources = [
    ...(customImage ? [customImage] : []),
    ...ex.photos.map((p) => `${PHOTO_BASE}${p}/0.jpg`),
  ];
  const src = sources[index] || "";

  useEffect(() => setIndex(0), [exKey, image]);

  return (
    <>
      <div
        className={`pic ${big ? "big" : ""} ${zoom ? "zoomable" : ""}`}
        onClick={zoom ? () => setOpen(true) : undefined}
      >
        <span className="pic-emoji">{ex.emoji}</span>
        {src && (
          <img
            key={src}
            src={src}
            alt={ex.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setIndex((i) => i + 1)}
          />
        )}
        {zoom && <span className="zoom-hint">🔍 Tap to zoom</span>}
      </div>

      {open && (
        <div className="overlay" onClick={() => setOpen(false)}>
          <div className="lightbox" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setOpen(false)}>✕</button>
            <div className="lightbox-img">
              {src ? <img src={src} alt={ex.name} referrerPolicy="no-referrer" /> : <span className="pic-emoji">{ex.emoji}</span>}
            </div>
            <h3>{ex.emoji} {ex.name}</h3>
            <p className="muscle">🎯 {ex.muscle}</p>
            <ol>
              {ex.steps.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </div>
        </div>
      )}
    </>
  );
}

function TimerRing({ timeLeft, total, rest }) {
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const ratio = total > 0 ? Math.min(1, Math.max(0, timeLeft / total)) : 0;
  const low = !rest && timeLeft <= 5 && timeLeft > 0;

  return (
    <div className={`ring ${rest ? "rest" : ""} ${low ? "low" : ""}`}>
      <svg viewBox="0 0 220 220">
        <circle className="ring-bg" cx="110" cy="110" r={radius} />
        <circle
          className="ring-fg"
          cx="110"
          cy="110"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
        />
      </svg>
      <div className="ring-text">
        {formatTime(timeLeft)}
        <small>{rest ? "REST" : "SECONDS"}</small>
      </div>
    </div>
  );
}

function Card({ emoji, title, desc, tags = [], exKey, image, onClick, disabled, className = "", extra }) {
  return (
    <button className={`card ${className}`} onClick={onClick} disabled={disabled}>
      <Pic exKey={exKey} image={image} />
      <div className="card-body">
        <strong>{emoji} {title}</strong>
        <small>{desc}</small>
        {extra && <em>{extra}</em>}
        <div className="tags">
          {tags.map((t) => <span key={t}>{t}</span>)}
        </div>
      </div>
    </button>
  );
}

function Session({ workout, goal, onComplete }) {
  const restTime = workout.challenge ? 10 : GOALS[goal].rest;
  const steps = workout.plan.map((key) => ({ ...EXERCISES[key], key }));

  const [index, setIndex] = useState(0);
  const [resting, setResting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(steps[0].type === "time" ? steps[0].amount : 0);
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [showExit, setShowExit] = useState(false);

  const current = steps[index];
  const next = steps[index + 1];
  const usesTimer = resting || current.type === "time";
  const infoStep = resting && next ? next : current;

  function goNext() {
    if (!resting) {
      if (index === steps.length - 1) {
        setFinished(true);
        return;
      }
      setResting(true);
      setTimeLeft(restTime);
    } else {
      const n = index + 1;
      setIndex(n);
      setResting(false);
      setTimeLeft(steps[n].type === "time" ? steps[n].amount : 0);
    }
  }

  useEffect(() => {
    if (paused || finished) return;
    const id = setInterval(() => {
      setSeconds((s) => s + 1);
      if (usesTimer) setTimeLeft((t) => t - 1);
    }, 1000);
    return () => clearInterval(id);
  }, [paused, finished, usesTimer]);

  useEffect(() => {
    if (usesTimer && !paused && !finished && timeLeft <= 0) goNext();
  }, [timeLeft]);

  const minutes = Math.max(1, Math.floor(seconds / 60));
  const calories = Math.round(minutes * (workout.calories / workout.duration));
  const doneCount = finished ? steps.length : resting ? index + 1 : index;

  return (
    <div className="page">
      <div className="topbar">
        <button className="round-btn" onClick={() => setShowExit(true)}>←</button>
        <div className="topbar-title">
          <h1>{workout.emoji} {workout.title}</h1>
          <small>{workout.challenge ? `${workout.day} Challenge • +${workout.points} pts` : `${GOALS[goal].title} • ${workout.duration} min`}</small>
        </div>
        <div className="counter">{Math.min(index + 1, steps.length)}/{steps.length}</div>
      </div>

      <div className="progress">
        {steps.map((s, i) => (
          <div key={i} className={`segment ${i < doneCount ? "done" : i === index ? "active" : ""}`} />
        ))}
      </div>

      <div className="session-grid">
        <section className="session-card">
          {finished ? (
            <>
              <div className="big-emoji">🏆</div>
              <h2>{workout.challenge ? "Challenge Complete!" : "Workout Complete!"}</h2>
              <p className="hint">Great job! You finished all the exercises.</p>
              <button className="btn big" onClick={() => onComplete({ minutes, calories, fullyDone: true })}>
                ✅ Save & Finish
              </button>
            </>
          ) : (
            <>
              <span className="badge">
                {resting ? "REST" : current.type === "time" ? "TIMED" : "REPS"}
              </span>

              {resting ? (
                <>
                  <h2>😮‍💨 Take a Break</h2>
                  <TimerRing timeLeft={timeLeft} total={restTime} rest />
                  <button className="link-btn" onClick={() => setTimeLeft((t) => t + 10)}>+10 sec</button>
                  <p className="hint">Next: <strong>{next?.name}</strong></p>
                  <Pic exKey={next.key} big zoom />
                </>
              ) : (
                <>
                  <Pic exKey={current.key} big zoom />
                  <h2>{current.name}</h2>

                  {current.type === "time" ? (
                    <TimerRing timeLeft={timeLeft} total={current.amount} />
                  ) : (
                    <div className="reps-box">
                      <strong>× {current.amount}</strong>
                      <span>REPS</span>
                    </div>
                  )}

                  {next && <p className="hint">Next: <strong>{next.name}</strong></p>}
                </>
              )}

              <div className="controls">
                {!resting && current.type === "reps" ? (
                  <button className="btn big" onClick={goNext}>✅ Done</button>
                ) : (
                  <button className="btn big" onClick={() => setPaused(!paused)}>
                    {paused ? "▶ Resume" : "⏸ Pause"}
                  </button>
                )}
                <button className="round-btn" onClick={goNext} title="Skip">⏭</button>
              </div>
            </>
          )}
        </section>

        <aside className="side">
          <div className="stats">
            <div><span>⏱️</span><strong>{formatTime(seconds)}</strong><small>Time</small></div>
            <div><span>🔥</span><strong>{calories}</strong><small>Kcal</small></div>
            <div><span>✅</span><strong>{doneCount}/{steps.length}</strong><small>Done</small></div>
          </div>

          {!finished && (
            <div className="how-box">
              <h3>📖 {resting ? "Up next" : "How to do"}: {infoStep.name}</h3>
              <p className="muscle">🎯 {infoStep.muscle}</p>
              <ol>
                {infoStep.steps.map((s, i) => <li key={i}>{s}</li>)}
              </ol>
            </div>
          )}

          <div className="how-box">
            <h3>📋 Workout Plan</h3>
            {steps.map((s, i) => (
              <div key={i} className={`plan-row ${i === index && !finished ? "current" : ""} ${i < doneCount ? "done" : ""}`}>
                <span>{i < doneCount ? "✓" : i + 1}</span>
                <p>{s.name}</p>
                <em>{amountText(s)}</em>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {showExit && (
        <div className="overlay">
          <div className="modal">
            <h3>Finish workout?</h3>
            <p>{minutes} min • {calories} kcal will be saved.</p>
            <div className="modal-btns">
              <button className="btn" onClick={() => setShowExit(false)}>Cancel</button>
              <button className="btn" onClick={() => onComplete({ minutes, calories, fullyDone: false })}>Yes, Finish</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Workouts() {
  const navigate = useNavigate();
  const { fitnessData, setFitnessData } = useFitness();
  const data = fitnessData || {};

  const [stage, setStage] = useState("home");
  const [tab, setTab] = useState("workouts");
  const [goal, setGoal] = useState("");
  const [category, setCategory] = useState("");
  const [active, setActive] = useState(null);
  const [toast, setToast] = useState("");
  const [popup, setPopup] = useState([]);

  const weekKey = getWeekKey();
  const dayIndex = getDayIndex();
  const weekDone = data.completedChallenges?.[weekKey] || [];
  const unlockedIds = data.achievements || [];

  const filtered = WORKOUTS.filter((w) => w.category === category && w.goals.includes(goal));
  const todays = CHALLENGES[dayIndex];

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  }

  function startWorkout(workout) {
    setActive(workout);
    setStage("session");
  }

  async function handleComplete({ minutes, calories, fullyDone }) {
    const workout = active;

    // Get the logged-in user's ID from localStorage
    const savedProfile = JSON.parse(localStorage.getItem("userProfile") || "{}");
    const userId = savedProfile.userId;

    if (!userId) {
      showToast("Please login again to save your workout.");
      return;
    }

    // Save the workout session in MySQL before updating the app progress
    try {
      const response = await fetch("http://localhost:5000/api/workouts/complete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          workoutTitle: workout.title,
          category: workout.category || "challenge",
          duration: minutes,
          calories,
          status: fullyDone ? "Completed" : "Partially Completed",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save workout in the database.");
      }
    } catch (error) {
      showToast(error.message || "Unable to connect to the backend server.");
      return;
    }

    // Update the existing FitTrack progress, challenges and achievements
    const earned = workout.challenge && fullyDone && !weekDone.includes(workout.id) ? workout.points : 0;

    const stats = {
      workoutCount: (data.workoutCount || 0) + 1,
      workoutMinutes: (data.workoutMinutes || 0) + minutes,
      workoutCalories: (data.workoutCalories || 0) + calories,
      challengeCount: (data.challengeCount || 0) + (earned ? 1 : 0),
      points: (data.points || 0) + earned,
      categoriesTried: workout.category
        ? Array.from(new Set([...(data.categoriesTried || []), workout.category]))
        : data.categoriesTried || [],
    };

    const unlocked = ACHIEVEMENTS.filter((a) => !unlockedIds.includes(a.id) && a.check(stats));

    setFitnessData((prev) => {
      const prevWeek = prev.completedChallenges?.[weekKey] || [];
      return {
        ...prev,
        ...stats,
        calories: (prev.steps || 0) * 0.04 + stats.workoutCalories,
        achievements: [...(prev.achievements || []), ...unlocked.map((a) => a.id)],
        completedChallenges: earned
          ? { ...(prev.completedChallenges || {}), [weekKey]: [...prevWeek, workout.id] }
          : prev.completedChallenges || {},
        workoutHistory: [
          { id: Date.now(), title: workout.title, duration: minutes, calories, date: new Date().toLocaleString() },
          ...(prev.workoutHistory || []),
        ],
      };
    });

    showToast(earned ? `Challenge complete! +${earned} points 🎉` : `${workout.title} saved! ${minutes} min • ${calories} kcal`);
    if (unlocked.length) setPopup(unlocked);

    setActive(null);
    setStage("home");
    setGoal("");
    setCategory("");
  }

  function challengeState(index, c) {
    if (weekDone.includes(c.id)) return "done";
    if (index === dayIndex) return "today";
    if (index > dayIndex) return "locked";
    return "missed";
  }

  return (
    <div className="workout-page">
      <style>{CSS}</style>

      {stage === "home" && (
        <div className="page">
          <header className="hero">
            <div>
              <h1>Train smarter, every day 💥</h1>
              <p>Pick a goal, work out, win challenges and unlock achievements.</p>
            </div>
            <div className="hero-stats">
              <div><strong>{data.workoutCount || 0}</strong><small>Workouts</small></div>
              <div><strong>{data.workoutMinutes || 0}</strong><small>Minutes</small></div>
              <div><strong>{Math.round(data.workoutCalories || 0)}</strong><small>Kcal</small></div>
              <div><strong>{data.points || 0}</strong><small>Points</small></div>
            </div>
          </header>

          <nav className="tabs">
            <button className={tab === "workouts" ? "active" : ""} onClick={() => setTab("workouts")}>🎯 Workouts</button>
            <button className={tab === "challenges" ? "active" : ""} onClick={() => setTab("challenges")}>🏆 Weekly Challenge</button>
            <button className={tab === "achievements" ? "active" : ""} onClick={() => setTab("achievements")}>
              🏅 Achievements ({unlockedIds.length}/{ACHIEVEMENTS.length})
            </button>
          </nav>

          {tab === "workouts" && (
            <>
              <h2 className="heading">🎯 What is your goal?</h2>
              <div className="grid">
                {Object.entries(GOALS).map(([key, g]) => (
                  <Card
                    key={key}
                    exKey={g.show}
                    image={g.image}
                    emoji={g.emoji}
                    title={g.title}
                    desc={g.desc}
                    tags={[`${g.rest}s rest`, `${WORKOUTS.filter((w) => w.goals.includes(key)).length} workouts`]}
                    onClick={() => { setGoal(key); setStage("category"); }}
                  />
                ))}
              </div>
            </>
          )}

          {tab === "challenges" && (
            <>
              <h2 className="heading">🏆 Weekly Full Body Challenge</h2>

              <div className="weekbar">
                <strong>{weekDone.length}/7 done</strong>
                <div className="track"><div className="fill" style={{ width: `${(weekDone.length / 7) * 100}%` }} /></div>
              </div>

              <div className="today-box">
                <Pic exKey={todays.plan[0]} big />
                <div className="today-info">
                  <div className="tags">
                    <span>TODAY • {todays.day}</span>
                    <span>{todays.level}</span>
                    <span>⏱️ {todays.duration} min</span>
                    <span>💎 +{todays.points} pts</span>
                  </div>
                  <h2>{todays.emoji} {todays.title}</h2>
                  <p>{todays.plan.map((k) => EXERCISES[k].name).join(" • ")}</p>
                  {weekDone.includes(todays.id) ? (
                    <button className="btn" disabled>✅ Completed today</button>
                  ) : (
                    <button className="btn" onClick={() => startWorkout(todays)}>▶ Start Challenge</button>
                  )}
                </div>
              </div>

              <h2 className="heading">This Week</h2>
              <div className="grid">
                {CHALLENGES.map((c, i) => {
                  const state = challengeState(i, c);
                  const playable = UNLOCK_ALL ? state !== "done" : state === "today";
                  const label = state === "done" ? "✅ DONE" : state === "locked" ? "🔒 Locked" : state === "missed" ? "Missed" : "▶ TODAY";
                  return (
                    <Card
                      key={c.id}
                      className={`day ${state}`}
                      exKey={c.plan[0]}
                      emoji={c.emoji}
                      title={`${c.day} • ${c.title}`}
                      desc={`${c.plan.length} exercises • ${c.level}`}
                      extra={`${label} • +${c.points} pts`}
                      disabled={!playable}
                      onClick={() => startWorkout(c)}
                    />
                  );
                })}
              </div>
            </>
          )}

          {tab === "achievements" && (
            <>
              <h2 className="heading">🏅 Your Achievements</h2>
              <div className="grid small">
                {ACHIEVEMENTS.map((a) => {
                  const unlocked = unlockedIds.includes(a.id);
                  return (
                    <div key={a.id} className={`ach ${unlocked ? "unlocked" : ""}`}>
                      <span className="ach-icon">{unlocked ? a.emoji : "🔒"}</span>
                      <strong>{a.title}</strong>
                      <small>{a.desc}</small>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div>
            <button className="btn" onClick={() => navigate(-1)}>← Back</button>
          </div>
        </div>
      )}

      {stage === "category" && (
        <div className="page">
          <div className="topbar">
            <button className="round-btn" onClick={() => setStage("home")}>←</button>
            <div className="topbar-title">
              <h1>Choose a Workout Type</h1>
              <small>{GOALS[goal].emoji} {GOALS[goal].title} • Step 2 of 3</small>
            </div>
          </div>

          <div className="grid">
            {Object.entries(CATEGORIES).map(([key, c]) => {
              const count = WORKOUTS.filter((w) => w.category === key && w.goals.includes(goal)).length;
              return (
                <Card
                  key={key}
                  exKey={c.show}
                  image={c.image}
                  emoji={c.emoji}
                  title={c.title}
                  desc={c.desc}
                  tags={[`${count} workouts`]}
                  onClick={() => { setCategory(key); setStage("list"); }}
                />
              );
            })}
          </div>
        </div>
      )}

      {stage === "list" && (
        <div className="page">
          <div className="topbar">
            <button className="round-btn" onClick={() => setStage("category")}>←</button>
            <div className="topbar-title">
              <h1>{CATEGORIES[category].emoji} {CATEGORIES[category].title}</h1>
              <small>Step 3 of 3 • {GOALS[goal].title}</small>
            </div>
            <div className="counter">{filtered.length}</div>
          </div>

          {filtered.length === 0 && <p>There are no workouts for this combination yet.</p>}

          <div className="grid">
            {filtered.map((w) => (
              <Card
                key={w.id}
                exKey={w.plan[0]}
                image={w.image}
                emoji={w.emoji}
                title={w.title}
                desc={`${w.plan.length} exercises • ${w.duration} min • ${w.calories} kcal`}
                tags={["⏱️ Timer + reps", `${w.plan.length} steps`]}
                onClick={() => startWorkout(w)}
              />
            ))}
          </div>

          {filtered.length > 0 && (
            <>
              <h2 className="heading">📖 Exercises You'll Learn</h2>
              <div className="grid small">
                {Array.from(new Set(filtered.flatMap((w) => w.plan))).map((key) => {
                  const ex = EXERCISES[key];
                  return (
                    <div key={key} className="tile">
                      <Pic exKey={key} zoom />
                      <div className="card-body">
                        <strong>{ex.name}</strong>
                        <small>{ex.muscle}</small>
                        <em>{ex.type === "time" ? `⏱️ ${ex.amount}s` : `🔁 ${ex.amount} reps`}</em>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {stage === "session" && active && (
        <Session key={active.id} workout={active} goal={goal || "maintain"} onComplete={handleComplete} />
      )}

      {popup.length > 0 && (
        <div className="overlay">
          <div className="modal">
            <div className="big-emoji">🏆</div>
            <h3>Achievement Unlocked!</h3>
            {popup.map((a) => (
              <p key={a.id}><strong>{a.emoji} {a.title}</strong><br /><small>{a.desc}</small></p>
            ))}
            <button className="btn" onClick={() => setPopup([])}>Awesome!</button>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

const CSS = `
.workout-page {
  --main: #7c3aed;
  --main-dark: #6d28d9;
  --soft: rgba(124, 58, 237, 0.1);
  --card: var(--card-bg, #fff);
  --line: var(--border-color, #e5e7eb);
  --muted: var(--text-secondary, #64748b);
  width: 100%;
}
.workout-page * { box-sizing: border-box; }
.page { padding: 24px clamp(16px, 4vw, 56px) 56px; display: flex; flex-direction: column; gap: 24px; }
.heading { margin: 0; font-size: 1.5rem; }

.btn {
  border: 0; cursor: pointer; color: #fff; font: inherit; font-weight: 800;
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  background: var(--main); padding: 13px 28px; border-radius: 999px;
  box-shadow: 0 8px 22px rgba(124, 58, 237, 0.35); transition: 0.2s;
}
.btn:hover:not(:disabled) { background: var(--main-dark); transform: translateY(-3px); box-shadow: 0 14px 30px rgba(124, 58, 237, 0.5); }
.btn:active:not(:disabled) { transform: scale(0.97); }
.btn:disabled { background: #94a3b8; box-shadow: none; cursor: not-allowed; }
.btn.big { min-width: 200px; padding: 18px 34px; font-size: 1.1rem; }
.round-btn {
  width: 54px; height: 54px; border-radius: 50%; border: 2px solid var(--main); cursor: pointer; font-size: 1.2rem;
  background: #fff; color: var(--main); transition: 0.2s;
}
.round-btn:hover { background: var(--main); color: #fff; transform: scale(1.08); }
.link-btn { border: 0; cursor: pointer; font: inherit; font-weight: 700; padding: 6px 16px; border-radius: 999px; background: var(--soft); color: var(--main); }
.link-btn:hover { background: var(--main); color: #fff; }

.hero {
  display: flex; flex-wrap: wrap; gap: 24px; align-items: center; justify-content: space-between;
  padding: clamp(24px, 4vw, 48px); border-radius: 28px; color: #fff; background: var(--main);
  box-shadow: 0 20px 48px rgba(124, 58, 237, 0.35);
}
.hero h1 { margin: 0 0 8px; font-size: clamp(1.7rem, 3.2vw, 2.7rem); }
.hero p { margin: 0; color: #ede9fe; max-width: 480px; }
.hero-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; min-width: 300px; }
.hero-stats div { display: flex; flex-direction: column; align-items: center; padding: 16px 10px; border-radius: 18px; background: rgba(255,255,255,0.18); }
.hero-stats strong { font-size: 1.4rem; }
.hero-stats small { color: #ede9fe; }

.tabs { display: flex; gap: 8px; padding: 6px; border-radius: 999px; width: fit-content; max-width: 100%; overflow-x: auto; background: var(--card); border: 1px solid var(--line); }
.tabs button { border: 0; background: transparent; padding: 12px 24px; border-radius: 999px; font: inherit; font-weight: 700; cursor: pointer; color: var(--muted); white-space: nowrap; transition: 0.25s; }
.tabs button:hover { color: var(--main); }
.tabs button.active { background: var(--main); color: #fff; box-shadow: 0 8px 20px rgba(124, 58, 237, 0.35); }

.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 22px; }
.grid.small { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
.card, .tile {
  display: flex; flex-direction: column; padding: 0; overflow: hidden; text-align: left; font: inherit; color: inherit;
  border-radius: 22px; background: var(--card); border: 1px solid var(--line);
  box-shadow: 0 8px 24px rgba(0,0,0,0.07); cursor: pointer; transition: 0.3s;
}
.tile { cursor: default; border-radius: 18px; }
.card:hover:not(:disabled) { transform: translateY(-6px); border-color: var(--main); box-shadow: 0 18px 38px rgba(124, 58, 237, 0.25); }
.card:disabled { cursor: not-allowed; }
.card.locked, .card.missed { opacity: 0.55; }
.card.today { border: 2px solid var(--main); }
.card.done { border-color: var(--main); }
.card-body { display: flex; flex-direction: column; gap: 6px; padding: 14px 18px 20px; }
.card-body strong { font-size: 1.1rem; }
.card-body small { color: var(--muted); line-height: 1.5; }
.card-body em { font-style: normal; font-weight: 800; font-size: 0.82rem; color: var(--main); }
.tags { display: flex; flex-wrap: wrap; gap: 8px; }
.tags span { padding: 5px 14px; border-radius: 999px; font-size: 0.76rem; font-weight: 700; background: var(--soft); color: var(--main); }

.pic { position: relative; width: 100%; aspect-ratio: 4 / 3; overflow: hidden; display: flex; align-items: center; justify-content: center; background: #fff; }
.pic.big { aspect-ratio: 16 / 9; max-height: 260px; border-radius: 20px; }
.pic.zoomable { cursor: zoom-in; }
.pic-emoji { font-size: 4rem; }
.pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; object-position: center; background: #fff; }
.zoom-hint { position: absolute; right: 10px; bottom: 10px; padding: 4px 12px; border-radius: 999px; font-size: 0.72rem; font-weight: 700; color: #fff; background: var(--main); z-index: 2; }

.lightbox { position: relative; width: min(100%, 560px); max-height: 92vh; overflow-y: auto; padding: 22px; border-radius: 24px; background: var(--card); }
.lightbox-img { display: flex; align-items: center; justify-content: center; min-height: 240px; border-radius: 16px; background: #fff; border: 1px solid var(--line); overflow: hidden; }
.lightbox-img img { width: 100%; max-height: 60vh; object-fit: contain; display: block; }
.lightbox h3 { margin: 14px 0 4px; }
.lightbox ol { margin: 8px 0 0; padding-left: 22px; line-height: 1.8; }
.close-btn { position: absolute; top: 12px; right: 12px; z-index: 3; width: 38px; height: 38px; border: 0; border-radius: 50%; cursor: pointer; font-size: 1rem; font-weight: 800; background: var(--main); color: #fff; }

.weekbar { display: flex; align-items: center; gap: 16px; padding: 16px 22px; border-radius: 20px; background: var(--card); border: 1px solid var(--line); }
.track { flex: 1; height: 14px; border-radius: 999px; background: var(--line); overflow: hidden; }
.fill { height: 100%; background: var(--main); border-radius: 999px; transition: width 0.5s; }
.today-box { display: grid; grid-template-columns: 1fr 1.2fr; overflow: hidden; border-radius: 26px; background: var(--card); border: 1px solid var(--line); box-shadow: 0 14px 36px rgba(0,0,0,0.1); }
.today-box .pic { height: 100%; min-height: 240px; max-height: none; border-radius: 0; aspect-ratio: auto; }
.today-info { padding: 28px; display: flex; flex-direction: column; gap: 14px; justify-content: center; align-items: flex-start; }
.today-info h2 { margin: 0; font-size: 1.8rem; }
.today-info p { margin: 0; color: var(--muted); line-height: 1.6; }

.ach { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding: 24px 14px; border-radius: 22px; background: var(--card); border: 1px solid var(--line); opacity: 0.6; }
.ach.unlocked { opacity: 1; border-color: var(--main); background: var(--soft); }
.ach-icon { width: 70px; height: 70px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2rem; background: var(--soft); }
.ach.unlocked .ach-icon { background: var(--main); }
.ach small { color: var(--muted); }

.topbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.topbar-title { flex: 1; text-align: center; }
.topbar-title h1 { margin: 0; font-size: 1.4rem; }
.topbar-title small { color: var(--muted); }
.counter { padding: 8px 18px; border-radius: 999px; background: var(--main); color: #fff; font-weight: 700; }
.progress { display: flex; gap: 6px; }
.segment { flex: 1; height: 8px; border-radius: 999px; background: var(--line); transition: 0.3s; }
.segment.done { background: var(--main); }
.segment.active { background: var(--main); opacity: 0.4; }

.session-grid { display: grid; grid-template-columns: minmax(340px, 1.05fr) minmax(320px, 1fr); gap: 24px; align-items: start; }
.session-card {
  display: flex; flex-direction: column; align-items: center; text-align: center; gap: 14px; padding: 28px 24px;
  border-radius: 28px; border: 1px solid var(--line); box-shadow: 0 14px 36px rgba(0,0,0,0.09); background: var(--card);
}
.session-card > .pic { width: 100%; }
.session-card h2 { margin: 0; font-size: 1.8rem; }
.hint { margin: 0; color: var(--muted); }
.big-emoji { font-size: 4rem; }
.badge { padding: 5px 16px; border-radius: 999px; font-size: 0.75rem; font-weight: 800; letter-spacing: 1.5px; background: var(--soft); color: var(--main); }
.controls { display: flex; align-items: center; justify-content: center; gap: 18px; margin-top: 6px; }
.reps-box { display: flex; flex-direction: column; align-items: center; padding: 14px 44px; border-radius: 24px; background: var(--soft); border: 2px dashed var(--main); }
.reps-box strong { font-size: 5rem; line-height: 1; color: var(--main); }
.reps-box span { font-weight: 700; letter-spacing: 2px; color: var(--muted); }

.ring { position: relative; width: 240px; height: 240px; }
.ring::before { content: ""; position: absolute; inset: 22px; border-radius: 50%; background: var(--soft); }
.ring svg { position: relative; width: 100%; height: 100%; transform: rotate(-90deg); }
.ring-bg { fill: none; stroke: var(--soft); stroke-width: 16; }
.ring-fg { fill: none; stroke: var(--main); stroke-width: 16; stroke-linecap: round; transition: stroke-dashoffset 1s linear; }
.ring.rest .ring-fg { opacity: 0.55; }
.ring-text { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; font-size: 3.2rem; font-weight: 800; color: var(--main); font-variant-numeric: tabular-nums; }
.ring-text small { font-size: 0.7rem; letter-spacing: 3px; color: var(--muted); }
.ring.low .ring-text { animation: beat 1s infinite; }
@keyframes beat { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.1); } }

.side { display: flex; flex-direction: column; gap: 18px; }
.stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.stats div { display: flex; flex-direction: column; align-items: center; padding: 14px 6px; border-radius: 18px; background: var(--card); border: 1px solid var(--line); }
.stats strong { font-size: 1.2rem; color: var(--main); }
.stats small { color: var(--muted); }
.how-box { padding: 18px 22px; border-radius: 22px; background: var(--card); border: 1px solid var(--line); border-left: 5px solid var(--main); }
.how-box h3 { margin: 0 0 8px; }
.how-box ol { margin: 8px 0 0; padding-left: 22px; line-height: 1.8; }
.muscle { margin: 0; font-weight: 700; color: var(--main); }
.plan-row { display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: 12px; }
.plan-row span { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 800; background: var(--line); }
.plan-row p { margin: 0; flex: 1; }
.plan-row em { font-style: normal; font-weight: 700; color: var(--muted); }
.plan-row.current { background: var(--soft); }
.plan-row.current span, .plan-row.done span { background: var(--main); color: #fff; }
.plan-row.done p { text-decoration: line-through; opacity: 0.6; }

.overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 16px; }
.modal { background: var(--card); padding: 28px; border-radius: 24px; width: min(100%, 400px); text-align: center; }
.modal-btns { display: flex; gap: 12px; justify-content: center; margin-top: 16px; }
.toast { position: fixed; bottom: 24px; right: 24px; background: var(--main); color: #fff; padding: 14px 22px; border-radius: 14px; box-shadow: 0 8px 26px rgba(0,0,0,0.25); z-index: 1100; font-weight: 600; }

@media (max-width: 980px) {
  .session-grid, .today-box { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
  .hero-stats { grid-template-columns: repeat(2, 1fr); min-width: 0; }
  .ring { width: 210px; height: 210px; }
  .ring-text { font-size: 2.8rem; }
  .reps-box strong { font-size: 4rem; }
}
`;

export default Workouts;