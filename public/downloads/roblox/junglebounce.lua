--[[
	Jungle Bounce Run v1 - Bamboo Canyon Edition 🌴💨
	Version: v1 (Dec 12, 2026) - check this line to know which copy you have!

	How to play:
	1. Put this script in ServerScriptService (or drag the .rbxmx template in)
	2. Press Play. The jungle course builds itself next to your spawn point!
	3. Run the dirt path. Step on yellow BOUNCE pads to fly over gullies
	   and rivers. Collect coins. Reach the trophy at the end!
	   (Pasting into the Command Bar only previews the course -
	   pads/checkpoints won't work that way. Use a Script + Play!)

	What's inside:
	- A long bamboo canyon course: dirt path, grass, bamboo, trees, rocks
	- 🟨 Bounce pads launch you over gullies and rivers
	- 🌊 Rivers and pits send you back to your checkpoint
	- 🛶 Moving platforms slide across wide gullies
	- 💨 Speed pads with an afterimage trail
	- 🪙 Golden coins to collect (leaderboard counts them)
	- 🚩 Checkpoint flags every 4 stages, R key / button to go back
	- 🏆 Trophy finish with confetti
]]

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local StarterPack = game:GetService("StarterPack")

-- ===== Settings you can change =====
local STAGES = 24                -- how many stages
local STAGE_LENGTH = 46          -- studs per stage
local PATH_WIDTH = 16            -- dirt path width

-- remove the old course if one was built before
local old = workspace:FindFirstChild("Jungle Bounce Run")
if old then old:Destroy() end

-- build next to YOUR spawn point so you can always see it
local startBase
local yourSpawn = workspace:FindFirstChildOfClass("SpawnLocation", true)
if yourSpawn then
	local sp = yourSpawn.Position
	startBase = Vector3.new(sp.X + 80, 0, sp.Z + 40)
else
	startBase = Vector3.new(150, 0, 40)
end
print("🌴 Jungle Bounce Run v1 built at", startBase, "- follow the dirt path!")

local course = Instance.new("Folder")
course.Name = "Jungle Bounce Run"
course.Parent = workspace

local function makePart(parent, size, cframe, color, material, name)
	local p = Instance.new("Part")
	p.Size = size
	p.CFrame = cframe
	p.Color = color
	p.Material = material or Enum.Material.SmoothPlastic
	p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	if name then p.Name = name end
	p.Parent = parent
	return p
end

local function makeSign(part, text, color)
	local gui = Instance.new("BillboardGui")
	gui.Size = UDim2.fromOffset(320, 70)
	gui.StudsOffset = Vector3.new(0, 5, 0)
	gui.AlwaysOnTop = true
	gui.Adornee = part
	gui.Parent = part
	local label = Instance.new("TextLabel")
	label.Size = UDim2.fromScale(1, 1)
	label.BackgroundTransparency = 1
	label.Text = text
	label.TextColor3 = color or Color3.fromRGB(255, 255, 255)
	label.TextScaled = true
	label.Font = Enum.Font.FredokaOne
	label.TextStrokeTransparency = 0.3
	label.Parent = gui
	return gui
end

local rng = Random.new(12345)

-- ===== scenery helpers =====
local function bamboo(x, z)
	local h = rng:NextNumber(18, 32)
	local stalk = makePart(course, Vector3.new(1.4, h, 1.4),
		CFrame.new(startBase + Vector3.new(x, h / 2, z)),
		Color3.fromRGB(70, 170, 80), Enum.Material.Wood, "Bamboo")
	stalk.Shape = Enum.PartType.Cylinder
	for i = 1, 3 do
		local leaf = makePart(course, Vector3.new(6, 3, 6),
			CFrame.new(startBase + Vector3.new(x + rng:NextNumber(-2, 2), h - i * 3, z + rng:NextNumber(-2, 2))),
			Color3.fromRGB(50, 160, 70), Enum.Material.Grass, "Leaves")
		leaf.Shape = Enum.PartType.Ball
		leaf.CanCollide = false
	end
end

local function tree(x, z)
	local trunk = makePart(course, Vector3.new(2.4, 12, 2.4),
		CFrame.new(startBase + Vector3.new(x, 6, z)),
		Color3.fromRGB(120, 85, 55), Enum.Material.Wood, "TreeTrunk")
	trunk.Shape = Enum.PartType.Cylinder
	for i = 1, 3 do
		local blob = makePart(course, Vector3.new(11 - i * 2, 7, 11 - i * 2),
			CFrame.new(startBase + Vector3.new(x, 12 + i * 3.5, z)),
			Color3.fromRGB(45, 145, 65), Enum.Material.Grass, "TreeTop")
		blob.Shape = Enum.PartType.Ball
		blob.CanCollide = false
	end
end

local function rock(x, z)
	local s = rng:NextNumber(2.5, 5)
	local r = makePart(course, Vector3.new(s, s * 0.75, s),
		CFrame.new(startBase + Vector3.new(x, s * 0.3, z)) * CFrame.Angles(0, rng:NextNumber(0, 3), 0),
		Color3.fromRGB(140, 140, 145), Enum.Material.Rock, "Rock")
	r.Shape = Enum.PartType.Ball
end

local flowerColors = {
	Color3.fromRGB(255, 110, 160), Color3.fromRGB(255, 220, 80),
	Color3.fromRGB(255, 140, 60), Color3.fromRGB(190, 130, 255),
}
local function flower(x, z)
	local f = makePart(course, Vector3.new(1.1, 1.1, 1.1),
		CFrame.new(startBase + Vector3.new(x, 1.2, z)),
		flowerColors[rng:NextInteger(1, #flowerColors)], Enum.Material.Neon, "Flower")
	f.Shape = Enum.PartType.Ball
	f.CanCollide = false
end

local function arch(z)
	-- vine archway over the path: arc of brown segments + leaves
	for i = 0, 10 do
		local a = math.pi * (i / 10)
		local x = math.cos(a) * 13
		local y = math.sin(a) * 13
		local seg = makePart(course, Vector3.new(3.2, 3.2, 3.2),
			CFrame.new(startBase + Vector3.new(x, y, z)),
			Color3.fromRGB(150, 115, 75), Enum.Material.Wood, "VineArch")
		seg.Shape = Enum.PartType.Ball
		if i % 2 == 0 then
			local leaf = makePart(course, Vector3.new(4.5, 2.5, 4.5),
				CFrame.new(startBase + Vector3.new(x, y + 1.8, z)),
				Color3.fromRGB(60, 170, 80), Enum.Material.Grass, "ArchLeaves")
			leaf.Shape = Enum.PartType.Ball
			leaf.CanCollide = false
		end
	end
end

-- ===== gameplay helpers =====
local coins = {}
local movers = {}

local function teleportToCheckpoint(player)
	local character = player.Character
	local hrp = character and character:WaitForChild("HumanoidRootPart", 5)
	if not hrp then return end
	local pos = player:GetAttribute("CheckpointPos") or (startBase + Vector3.new(0, 5, 0))
	hrp.CFrame = CFrame.new(pos)
	hrp.AssemblyLinearVelocity = Vector3.zero
end

local function bouncePad(x, z, power)
	local pad = makePart(course, Vector3.new(10, 0.8, 8),
		CFrame.new(startBase + Vector3.new(x, 1.1, z)),
		Color3.fromRGB(255, 205, 40), Enum.Material.Neon, "🟨BouncePad")
	-- chevron arrows on the pad
	for i = 0, 1 do
		local chev = makePart(course, Vector3.new(6 - i * 2, 0.3, 1.6),
			CFrame.new(startBase + Vector3.new(x, 1.65, z + 1.8 - i * 2.6)),
			Color3.fromRGB(120, 80, 20), Enum.Material.SmoothPlastic, "Chevron")
		chev.CanCollide = false
	end
	local busy = {}
	pad.Touched:Connect(function(hit)
		local character = hit.Parent
		local player = character and Players:GetPlayerFromCharacter(character)
		local hrp = character and character:FindFirstChild("HumanoidRootPart")
		if not (player and hrp) or busy[player] then return end
		busy[player] = true
		-- BOING! forward and up
		hrp.AssemblyLinearVelocity = Vector3.new(0, power or 58, -42)
		task.delay(0.6, function() busy[player] = nil end)
	end)
	return pad
end

local function speedPad(x, z)
	local pad = makePart(course, Vector3.new(12, 0.6, 10),
		CFrame.new(startBase + Vector3.new(x, 1, z)),
		Color3.fromRGB(80, 220, 255), Enum.Material.Neon, "💨SpeedPad")
	local busy = {}
	pad.Touched:Connect(function(hit)
		local character = hit.Parent
		local player = character and Players:GetPlayerFromCharacter(character)
		local humanoid = character and character:FindFirstChildOfClass("Humanoid")
		local hrp = character and character:FindFirstChild("HumanoidRootPart")
		if not (player and humanoid and hrp) or busy[player] then return end
		busy[player] = true
		humanoid.WalkSpeed = 38
		player:SetAttribute("SpeedUntil", os.clock() + 4)
		-- afterimage trail
		local a0 = Instance.new("Attachment")
		a0.Position = Vector3.new(0, 1, 0)
		a0.Parent = hrp
		local a1 = Instance.new("Attachment")
		a1.Position = Vector3.new(0, -1, 0)
		a1.Parent = hrp
		local trail = Instance.new("Trail")
		trail.Attachment0 = a0
		trail.Attachment1 = a1
		trail.Color = ColorSequence.new(Color3.fromRGB(80, 220, 255))
		trail.Transparency = NumberSequence.new(0.25, 1)
		trail.Lifetime = 0.4
		trail.Parent = hrp
		task.delay(4.1, function()
			if humanoid.Parent and os.clock() >= (player:GetAttribute("SpeedUntil") or 0) then
				humanoid.WalkSpeed = 16
			end
			trail:Destroy()
			a0:Destroy()
			a1:Destroy()
			busy[player] = nil
		end)
	end)
	return pad
end

local function coin(x, y, z)
	local c = makePart(course, Vector3.new(0.5, 2.6, 2.6),
		CFrame.new(startBase + Vector3.new(x, y, z)) * CFrame.Angles(0, 0, math.rad(90)),
		Color3.fromRGB(255, 210, 50), Enum.Material.Neon, "🪙Coin")
	c.Shape = Enum.PartType.Cylinder
	c.CanCollide = false
	c.Touched:Connect(function(hit)
		local character = hit.Parent
		local player = character and Players:GetPlayerFromCharacter(character)
		if not player or not c.Parent then return end
		local stats = player:FindFirstChild("leaderstats")
		local coinsStat = stats and stats:FindFirstChild("Coins")
		if coinsStat then coinsStat.Value = coinsStat.Value + 1 end
		c:Destroy()
	end)
	table.insert(coins, c)
	return c
end

local function checkpointFlag(stage, z)
	local pole = makePart(course, Vector3.new(0.6, 14, 0.6),
		CFrame.new(startBase + Vector3.new(-11, 7, z)),
		Color3.fromRGB(240, 240, 240), Enum.Material.SmoothPlastic, "FlagPole")
	pole.Shape = Enum.PartType.Cylinder
	local flag = makePart(course, Vector3.new(6, 3.5, 0.4),
		CFrame.new(startBase + Vector3.new(-7.8, 12, z)),
		Color3.fromRGB(255, 90, 90), Enum.Material.Neon, "🚩CheckpointFlag")
	flag.CanCollide = false
	makeSign(pole, "🚩 Stage " .. stage, Color3.fromRGB(255, 240, 170))
	-- invisible trigger across the path
	local trigger = makePart(course, Vector3.new(PATH_WIDTH + 8, 8, 2),
		CFrame.new(startBase + Vector3.new(0, 4, z)),
		Color3.fromRGB(255, 255, 255), Enum.Material.SmoothPlastic, "CheckpointTrigger")
	trigger.Transparency = 1
	trigger.CanCollide = false
	trigger.Touched:Connect(function(hit)
		local character = hit.Parent
		local player = character and Players:GetPlayerFromCharacter(character)
		if not player then return end
		if stage > (player:GetAttribute("CheckpointStage") or 0) then
			player:SetAttribute("CheckpointStage", stage)
			player:SetAttribute("CheckpointPos", startBase + Vector3.new(0, 5, z + 4))
		end
	end)
end

-- ===== build the course =====
-- start platform
local startDisc = makePart(course, Vector3.new(2, 46, 46),
	CFrame.new(startBase + Vector3.new(0, 0.5, 6)) * CFrame.Angles(0, 0, math.rad(90)),
	Color3.fromRGB(90, 200, 110), Enum.Material.Grass, "Start")
startDisc.Shape = Enum.PartType.Cylinder
makeSign(startDisc, "🌴 Jungle Bounce Run! Follow the path!", Color3.fromRGB(255, 240, 150))
local spawn = Instance.new("SpawnLocation")
spawn.Size = Vector3.new(10, 1, 10)
spawn.CFrame = CFrame.new(startBase + Vector3.new(0, 2, 6))
spawn.Color = Color3.fromRGB(80, 255, 140)
spawn.Material = Enum.Material.Neon
spawn.Anchored = true
spawn.Neutral = true
spawn.Parent = course
arch(0)

local kinds = {"run", "gap", "river", "coins", "mover", "speed"}
for stage = 1, STAGES do
	local zStart = -(stage - 1) * STAGE_LENGTH - 14
	local zMid = zStart - STAGE_LENGTH / 2
	local kind = kinds[((stage - 1) % #kinds) + 1]

	-- stage trigger (leaderboard stage counter)
	local trigger = makePart(course, Vector3.new(PATH_WIDTH + 8, 8, 2),
		CFrame.new(startBase + Vector3.new(0, 4, zStart)),
		Color3.fromRGB(255, 255, 255), Enum.Material.SmoothPlastic, "StageTrigger")
	trigger.Transparency = 1
	trigger.CanCollide = false
	trigger.Touched:Connect(function(hit)
		local character = hit.Parent
		local player = character and Players:GetPlayerFromCharacter(character)
		if not player then return end
		local stats = player:FindFirstChild("leaderstats")
		local stageStat = stats and stats:FindFirstChild("Stage")
		if stageStat and stage > stageStat.Value then
			stageStat.Value = stage
		end
	end)

	local function ground(zFrom, zTo)
		local len = math.abs(zTo - zFrom)
		local zc = (zFrom + zTo) / 2
		makePart(course, Vector3.new(48, 2, len),
			CFrame.new(startBase + Vector3.new(0, 0, zc)),
			Color3.fromRGB(85, 175, 85), Enum.Material.Grass, "Grass")
		makePart(course, Vector3.new(PATH_WIDTH, 0.6, len),
			CFrame.new(startBase + Vector3.new(0, 1.1, zc)),
			Color3.fromRGB(165, 120, 80), Enum.Material.Ground, "DirtPath")
	end

	if kind == "gap" or kind == "river" or kind == "mover" then
		local gapLen = (kind == "mover") and 26 or 19
		local gapStart = zMid + gapLen / 2
		local gapEnd = zMid - gapLen / 2
		ground(zStart, gapStart)
		ground(gapEnd, zStart - STAGE_LENGTH)
		-- pit walls
		makePart(course, Vector3.new(48, 14, 2),
			CFrame.new(startBase + Vector3.new(0, -6, gapStart)),
			Color3.fromRGB(120, 90, 65), Enum.Material.Rock, "PitWall")
		makePart(course, Vector3.new(48, 14, 2),
			CFrame.new(startBase + Vector3.new(0, -6, gapEnd)),
			Color3.fromRGB(120, 90, 65), Enum.Material.Rock, "PitWall")
		if kind == "river" then
			local water = makePart(course, Vector3.new(48, 1, gapLen),
				CFrame.new(startBase + Vector3.new(0, -3, zMid)),
				Color3.fromRGB(60, 160, 255), Enum.Material.Glass, "🌊River")
			water.Transparency = 0.35
			water.Touched:Connect(function(hit)
				local character = hit.Parent
				local player = character and Players:GetPlayerFromCharacter(character)
				if player then teleportToCheckpoint(player) end
			end)
			bouncePad(0, gapStart + 7, 58)
			-- coin arc over the river
			for i = 0, 4 do
				local t = i / 4
				coin(0, 4 + math.sin(t * math.pi) * 9, gapStart - t * gapLen)
			end
		elseif kind == "gap" then
			-- spiky thorns at the bottom of the gully
			for i = 1, 14 do
				local thorn = makePart(course, Vector3.new(1.6, 5, 1.6),
					CFrame.new(startBase + Vector3.new(rng:NextNumber(-9, 9), -6, zMid + rng:NextNumber(-7, 7))),
					Color3.fromRGB(90, 140, 60), Enum.Material.Wood, "Thorn")
				thorn.Shape = Enum.PartType.Cylinder
			end
			bouncePad(0, gapStart + 7, 58)
			for i = 0, 4 do
				local t = i / 4
				coin(0, 4 + math.sin(t * math.pi) * 9, gapStart - t * gapLen)
			end
		else -- mover
			local platform = makePart(course, Vector3.new(11, 1.2, 11),
				CFrame.new(startBase + Vector3.new(0, 1.2, zMid)),
				Color3.fromRGB(255, 170, 70), Enum.Material.WoodPlanks, "🛶MovingPlatform")
			table.insert(movers, {part = platform, base = platform.CFrame, amp = 8, phase = stage})
			coin(-8, 4, zMid)
			coin(8, 4, zMid)
		end
	else
		ground(zStart, zStart - STAGE_LENGTH)
		if kind == "speed" then
			speedPad(0, zStart - 10)
			for i = 1, 5 do
				coin(0, 3.5, zStart - 16 - i * 5)
			end
		elseif kind == "coins" then
			-- zigzag coin trail + a bounce pad for fun
			for i = 1, 7 do
				coin(math.sin(i * 1.2) * 5, 3.5, zStart - i * 6)
			end
			bouncePad(0, zMid, 48)
		else -- run
			for i = 1, 3 do
				coin(rng:NextNumber(-4, 4), 3.5, zStart - i * 13)
			end
		end
	end

	-- scenery both sides
	for i = 1, 7 do
		local z = zStart - rng:NextNumber(2, STAGE_LENGTH - 2)
		local side = (i % 2 == 0) and 1 or -1
		local x = side * rng:NextNumber(15, 23)
		local roll = rng:NextNumber()
		if roll < 0.55 then
			bamboo(x, z)
		elseif roll < 0.75 then
			tree(x, z)
		elseif roll < 0.9 then
			rock(x, z)
		else
			flower(side * rng:NextNumber(10, 13), z)
		end
	end
	flower(rng:NextNumber(-13, -10), zMid)
	flower(rng:NextNumber(10, 13), zMid - 8)

	if stage % 4 == 0 then
		arch(zStart - STAGE_LENGTH + 4)
		checkpointFlag(stage, zStart - STAGE_LENGTH + 6)
	end
end

-- ===== finish =====
local zFinish = -STAGES * STAGE_LENGTH - 14
makePart(course, Vector3.new(48, 2, 40),
	CFrame.new(startBase + Vector3.new(0, 0, zFinish - 20)),
	Color3.fromRGB(85, 175, 85), Enum.Material.Grass, "Grass")
makePart(course, Vector3.new(PATH_WIDTH, 0.6, 40),
	CFrame.new(startBase + Vector3.new(0, 1.1, zFinish - 20)),
	Color3.fromRGB(165, 120, 80), Enum.Material.Ground, "DirtPath")
arch(zFinish - 6)
local trophyBase = makePart(course, Vector3.new(10, 3, 10),
	CFrame.new(startBase + Vector3.new(0, 2.5, zFinish - 26)),
	Color3.fromRGB(255, 215, 80), Enum.Material.Neon, "🏆TrophyBase")
makeSign(trophyBase, "🏆 You finished Jungle Bounce Run!", Color3.fromRGB(255, 240, 150))
local cup = makePart(course, Vector3.new(5, 6, 5),
	CFrame.new(startBase + Vector3.new(0, 7, zFinish - 26)),
	Color3.fromRGB(255, 200, 40), Enum.Material.Neon, "🏆Trophy")
cup.Shape = Enum.PartType.Cylinder
local confetti = Instance.new("ParticleEmitter")
confetti.Color = ColorSequence.new({
	ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 110, 160)),
	ColorSequenceKeypoint.new(0.5, Color3.fromRGB(80, 220, 255)),
	ColorSequenceKeypoint.new(1, Color3.fromRGB(255, 220, 80)),
})
confetti.Rate = 60
confetti.Lifetime = NumberRange.new(1, 2)
confetti.Speed = NumberRange.new(12, 20)
confetti.SpreadAngle = Vector2.new(35, 35)
confetti.Size = NumberSequence.new(0.5)
confetti.Parent = cup
checkpointFlag(STAGES, zFinish - 4)

-- spinning coins + sliding platforms
RunService.Heartbeat:Connect(function()
	local t = os.clock()
	for _, c in ipairs(coins) do
		if c.Parent then
			c.CFrame = CFrame.new(c.Position) * CFrame.Angles(0, t * 3, math.rad(90))
		end
	end
	for _, m in ipairs(movers) do
		local offset = math.sin(t * 0.7 + m.phase) * m.amp
		m.part.CFrame = m.base * CFrame.new(offset, 0, 0)
	end
end)

-- ===== players =====
local function setupPlayer(player)
	player.RespawnLocation = spawn
	local oldStats = player:FindFirstChild("leaderstats")
	if oldStats then oldStats:Destroy() end
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats"
	leaderstats.Parent = player
	local stageStat = Instance.new("IntValue")
	stageStat.Name = "Stage"
	stageStat.Parent = leaderstats
	local coinsStat = Instance.new("IntValue")
	coinsStat.Name = "Coins"
	coinsStat.Parent = leaderstats
	player:SetAttribute("CheckpointStage", 0)
	player:SetAttribute("CheckpointPos", startBase + Vector3.new(0, 5, 6))
	player.CharacterAdded:Connect(function()
		task.wait(0.2)
		teleportToCheckpoint(player)
	end)
	if player.Character then
		task.spawn(function()
			task.wait(0.2)
			teleportToCheckpoint(player)
		end)
	end
end
Players.PlayerAdded:Connect(setupPlayer)
for _, player in ipairs(Players:GetPlayers()) do
	task.spawn(setupPlayer, player)
end

-- falling into a pit sends you back to your checkpoint
task.spawn(function()
	while true do
		task.wait(0.5)
		for _, player in ipairs(Players:GetPlayers()) do
			local hrp = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			if hrp and hrp.Position.Y < startBase.Y - 12 then
				teleportToCheckpoint(player)
			end
		end
	end
end)

-- Press R to go back to your checkpoint (respawn)
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local respawnEvent = ReplicatedStorage:FindFirstChild("JungleBackToCheckpoint")
if not respawnEvent then
	respawnEvent = Instance.new("RemoteEvent")
	respawnEvent.Name = "JungleBackToCheckpoint"
	respawnEvent.Parent = ReplicatedStorage
end
respawnEvent.OnServerEvent:Connect(function(player)
	teleportToCheckpoint(player)
end)

local StarterPlayer = game:GetService("StarterPlayer")
pcall(function()
	local scripts = StarterPlayer:WaitForChild("StarterPlayerScripts", 5)
	if not scripts then return end
	local oldLocal = scripts:FindFirstChild("JungleCheckpointButton")
	if oldLocal then oldLocal:Destroy() end
	local localScript = Instance.new("LocalScript")
	localScript.Name = "JungleCheckpointButton"
	localScript.Source = [[
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local UserInputService = game:GetService("UserInputService")
local player = Players.LocalPlayer
local event = ReplicatedStorage:WaitForChild("JungleBackToCheckpoint")
local function goBack()
	event:FireServer()
end
UserInputService.InputBegan:Connect(function(input, processed)
	if processed then return end
	if input.KeyCode == Enum.KeyCode.R then
		goBack()
	end
end)
local gui = Instance.new("ScreenGui")
gui.Name = "JungleCheckpointGui"
gui.ResetOnSpawn = false
local button = Instance.new("TextButton")
button.Size = UDim2.fromOffset(170, 64)
button.Position = UDim2.new(1, -190, 1, -150)
button.BackgroundColor3 = Color3.fromRGB(60, 180, 90)
button.TextColor3 = Color3.fromRGB(255, 255, 255)
button.Font = Enum.Font.FredokaOne
button.TextSize = 22
button.Text = "🚩 Checkpoint (R)"
local corner = Instance.new("UICorner")
corner.CornerRadius = UDim.new(0, 16)
corner.Parent = button
button.Parent = gui
button.MouseButton1Click:Connect(goBack)
gui.Parent = player:WaitForChild("PlayerGui")
]]
	localScript.Parent = scripts
end)

print("🌴 Jungle Bounce Run is ready! Bounce over the rivers - press Play!")
