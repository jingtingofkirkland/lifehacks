--[[
	Parkour 100 v13 - Fancy Trap Edition 🌈🔥
	Version: v13 (Dec 11, 2026) - check this line to know which copy you have!
	How to use:
	1. Drag this file straight into Roblox Studio,
	   or copy everything and paste it into a Script in ServerScriptService
	2. Press the Play button and start jumping!
	   (Pasting into the Command Bar only previews the tower -
	   traps/checkpoints won't work that way. Use a Script + Play!)

	How to play:
	- 100 floors - reach the top to win 🏆
	- Every floor has platforms in different directions. Pick the right way!
	- 🔥 Red lava platforms kill you. 🧊 Ice platforms make you slide!
	- 👻 Fake platforms look just like the real one, but vanish under your feet
	- ⭐ Secret: the real platform has a tiny white glowing dot in the middle.
	  Higher up, the dot gets smaller and there are more fakes - look closely!
	- Checkpoint every 10 floors. Dying sends you back to the last checkpoint
	- Falling does NOT force you back: press R or tap the button (bottom right)
	- 3 floors in every 10 are a straight sprint with a speed pad 💨
	- ⚡ Speed orb = run faster. 🦘 Jump orb = jump super high, skip floors!
	- Friends can join, and everyone gets a push tool 😆
	Don't want it anymore? Just delete the Script. Your own stuff stays safe.
]]

local Players = game:GetService("Players")
local Lighting = game:GetService("Lighting")
local RunService = game:GetService("RunService")
local Debris = game:GetService("Debris")
local StarterPack = game:GetService("StarterPack")

-- ===== Settings you can change =====
local TOTAL_FLOORS = 100                        -- how many floors
local TOWER_POSITION = nil                      -- auto: builds next to your spawn point
local FLOOR_HEIGHT = 3.8                        -- height of each floor
local TOWER_RADIUS = 26                         -- tower radius (bigger circle = gentler turns)
local ANGLE_STEP = 0.22                         -- turn per floor in radians (smaller = gentler, less camera turning)
local TRAPS_ENABLED = true                      -- true = trap platforms on, false = easy mode

-- remove the old tower if one was built before
local old = workspace:FindFirstChild("Parkour 100") or workspace:FindFirstChild("一百层跑酷")
if old then old:Destroy() end

-- build the tower right next to YOUR spawn point, so you can always see it
if not TOWER_POSITION then
	local yourSpawn = workspace:FindFirstChildOfClass("SpawnLocation", true)
	if yourSpawn then
		local sp = yourSpawn.Position
		TOWER_POSITION = Vector3.new(sp.X + 75, 0, sp.Z)
	else
		TOWER_POSITION = Vector3.new(150, 0, 0)
	end
end
print("🏰 Parkour 100 v13 built at", TOWER_POSITION, "- look for the green beacon!")

local tower = Instance.new("Folder")
tower.Name = "Parkour 100"
tower.Parent = workspace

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
	gui.Size = UDim2.new(0, 280, 0, 64)
	gui.StudsOffset = Vector3.new(0, 5, 0)
	gui.AlwaysOnTop = true
	gui.Adornee = part
	gui.Parent = part
	local label = Instance.new("TextLabel")
	label.Size = UDim2.new(1, 0, 1, 0)
	label.BackgroundTransparency = 1
	label.Text = text
	label.TextColor3 = color or Color3.fromRGB(255, 255, 255)
	label.TextScaled = true
	label.Font = Enum.Font.FredokaOne
	label.TextStrokeTransparency = 0.4
	label.Parent = gui
end

-- ===== Fancy sky and lighting =====
Lighting.ClockTime = 15
Lighting.Brightness = 2
Lighting.Ambient = Color3.fromRGB(130, 130, 160)
for _, className in ipairs({"Atmosphere", "BloomEffect", "SunRaysEffect", "ColorCorrectionEffect"}) do
	local existing = Lighting:FindFirstChildOfClass(className)
	if existing then existing:Destroy() end
end
local atmosphere = Instance.new("Atmosphere")
atmosphere.Density = 0.3
atmosphere.Offset = 0.25
atmosphere.Color = Color3.fromRGB(199, 224, 255)
atmosphere.Decay = Color3.fromRGB(160, 140, 220)
atmosphere.Glare = 0.3
atmosphere.Haze = 2
atmosphere.Parent = Lighting
local bloom = Instance.new("BloomEffect")
bloom.Intensity = 0.6
bloom.Size = 24
bloom.Threshold = 0.9
bloom.Parent = Lighting
local sunRays = Instance.new("SunRaysEffect")
sunRays.Intensity = 0.08
sunRays.Parent = Lighting
local colorCorrection = Instance.new("ColorCorrectionEffect")
colorCorrection.Saturation = 0.25
colorCorrection.Contrast = 0.05
colorCorrection.Parent = Lighting

-- ===== Start disc =====
local startPos = TOWER_POSITION + Vector3.new(0, 1, 0)
local startDisc = makePart(tower, Vector3.new(2, 64, 64),
	CFrame.new(startPos) * CFrame.Angles(0, 0, math.rad(90)),
	Color3.fromRGB(90, 220, 130), Enum.Material.Grass, "Start")
startDisc.Shape = Enum.PartType.Cylinder
makeSign(startDisc, "🏁 Start! Watch for traps - climb to floor 100!", Color3.fromRGB(255, 240, 150))

local spawn = Instance.new("SpawnLocation")
spawn.Size = Vector3.new(8, 1, 8)
spawn.CFrame = CFrame.new(startPos + Vector3.new(0, 1.6, 0))
spawn.Color = Color3.fromRGB(80, 255, 140)
spawn.Material = Enum.Material.Neon
spawn.Anchored = true
spawn.Neutral = true
spawn.Parent = tower

-- tall light beacon so you can spot the tower from anywhere
local beacon = makePart(tower, Vector3.new(3, 340, 3),
	CFrame.new(startPos + Vector3.new(0, 170, 0)),
	Color3.fromRGB(120, 255, 170), Enum.Material.Neon, "Beacon")
beacon.Transparency = 0.75
beacon.CanCollide = false

-- glowing pillars around the start
for i = 0, 7 do
	local a = i / 8 * math.pi * 2
	local pos = startPos + Vector3.new(math.cos(a) * 30, 5, math.sin(a) * 30)
	makePart(tower, Vector3.new(1.2, 10, 1.2), CFrame.new(pos),
		Color3.fromHSV(i / 8, 0.7, 1), Enum.Material.Neon, "LightPillar")
end

-- ===== Trap platforms =====
-- how many traps on this floor? More as you go up
local function trapCountForFloor(floor)
	if not TRAPS_ENABLED then return 0 end
	if floor <= 20 then return 1 end
	if floor <= 50 then return 2 end
	if floor <= 80 then return 3 end
	return 4
end

-- lava platform: red, on fire, deadly
local function makeLavaTrap(pos, size, angle)
	local lava = makePart(tower, size,
		CFrame.new(pos) * CFrame.Angles(0, -angle, 0),
		Color3.fromRGB(255, 70, 20), Enum.Material.Neon, "🔥LavaTrap")
	local fire = Instance.new("Fire")
	fire.Size = 6
	fire.Heat = 8
	fire.Color = Color3.fromRGB(255, 120, 30)
	fire.SecondaryColor = Color3.fromRGB(255, 40, 10)
	fire.Parent = lava
	local light = Instance.new("PointLight")
	light.Color = Color3.fromRGB(255, 100, 40)
	light.Range = 12
	light.Brightness = 1.2
	light.Parent = lava
	lava.Touched:Connect(function(hit)
		local humanoid = hit.Parent and hit.Parent:FindFirstChildOfClass("Humanoid")
		if humanoid and humanoid.Health > 0 then
			humanoid.Health = 0
		end
	end)
	return lava
end

-- fake platform: looks real, vanishes when stepped on (back in 3s)
local function makeFakeTrap(pos, size, angle, color)
	local fake = makePart(tower, size,
		CFrame.new(pos) * CFrame.Angles(0, -angle, 0),
		color, Enum.Material.SmoothPlastic, "👻FakePlatform")
	fake.Transparency = 0.12
	local busy = false
	fake.Touched:Connect(function(hit)
		if busy then return end
		local character = hit.Parent
		if not character or not character:FindFirstChildOfClass("Humanoid") then return end
		busy = true
		fake.CanCollide = false
		fake.Transparency = 1
		task.wait(3)
		fake.CanCollide = true
		fake.Transparency = 0.12
		busy = false
	end)
	return fake
end

-- ice platform: super slippery, you slide fast and might fly off!
local function makeIceTrap(pos, size, angle)
	local ice = makePart(tower, size,
		CFrame.new(pos) * CFrame.Angles(0, -angle, 0),
		Color3.fromRGB(170, 225, 255), Enum.Material.Ice, "🧊IcePlatform")
	ice.CustomPhysicalProperties = PhysicalProperties.new(0.7, 0.05, 0.5)
	local busy = false
	ice.Touched:Connect(function(hit)
		if busy then return end
		local character = hit.Parent
		local player = character and Players:GetPlayerFromCharacter(character)
		local humanoid = character and character:FindFirstChildOfClass("Humanoid")
		local hrp = character and character:FindFirstChild("HumanoidRootPart")
		if not (player and humanoid and hrp) then return end
		busy = true
		-- slide! boost speed in the direction you're facing
		humanoid.WalkSpeed = 30
		player:SetAttribute("SpeedUntil", os.clock() + 2)
		local look = hrp.CFrame.LookVector
		hrp.AssemblyLinearVelocity = Vector3.new(look.X * 26, hrp.AssemblyLinearVelocity.Y, look.Z * 26)
		task.delay(2.1, function()
			if humanoid.Parent and os.clock() >= (player:GetAttribute("SpeedUntil") or 0) then
				humanoid.WalkSpeed = 16
			end
		end)
		task.wait(1)
		busy = false
	end)
	return ice
end

-- the real platform's secret mark: a tiny white glowing dot (smaller higher up)
local function addRealMark(platform, floor)
	local dotSize = math.max(0.35, 1.1 - (floor / TOTAL_FLOORS) * 0.75)
	local dot = makePart(platform, Vector3.new(dotSize, 0.15, dotSize),
		platform.CFrame * CFrame.new(0, 0.58, 0),
		Color3.fromRGB(255, 255, 255), Enum.Material.Neon, "⭐RealMark")
	dot.Shape = Enum.PartType.Cylinder
	dot.CFrame = platform.CFrame * CFrame.new(0, 0.58, 0) * CFrame.Angles(0, 0, math.rad(90))
	dot.CanCollide = false
	return dot
end

-- ===== The 100 floors =====
local movers = {}
local pickups = {}
local winEmitter = nil

-- pickup effects: speed / jump, both timed, with visible effects on the body
local function showEffect(player, humanoid, kind, seconds)
	local character = humanoid.Parent
	local hrp = character and character:FindFirstChild("HumanoidRootPart")
	if not hrp then return end
	local name = "Effect_" .. kind
	local old = hrp:FindFirstChild(name)
	if old then old:Destroy() end
	local folder = Instance.new("Folder")
	folder.Name = name
	folder.Parent = hrp
	-- icon floating above the head
	local gui = Instance.new("BillboardGui")
	gui.Size = UDim2.fromOffset(60, 60)
	gui.StudsOffset = Vector3.new(0, 3.2, 0)
	gui.AlwaysOnTop = true
	gui.Adornee = hrp
	gui.Parent = folder
	local label = Instance.new("TextLabel")
	label.Size = UDim2.fromScale(1, 1)
	label.BackgroundTransparency = 1
	label.Text = (kind == "speed") and "⚡" or "🦘"
	label.TextScaled = true
	label.Parent = gui
	if kind == "speed" then
		-- afterimage trail while running fast
		local a0 = Instance.new("Attachment")
		a0.Position = Vector3.new(0, 1, 0)
		a0.Parent = folder
		local a1 = Instance.new("Attachment")
		a1.Position = Vector3.new(0, -1, 0)
		a1.Parent = folder
		-- attachments must live in the part to follow it
		a0.Parent = hrp
		a1.Parent = hrp
		a0.Name = name .. "_a0"
		a1.Name = name .. "_a1"
		local trail = Instance.new("Trail")
		trail.Attachment0 = a0
		trail.Attachment1 = a1
		trail.Color = ColorSequence.new(Color3.fromRGB(255, 220, 60))
		trail.Transparency = NumberSequence.new(0.25, 1)
		trail.Lifetime = 0.4
		trail.MinLength = 0.1
		trail.Parent = folder
	else
		-- springy green sparkles + glow while jump boost is on
		local light = Instance.new("PointLight")
		light.Color = Color3.fromRGB(90, 255, 140)
		light.Range = 10
		light.Brightness = 1.5
		light.Parent = folder
		local sparkles = Instance.new("ParticleEmitter")
		sparkles.Color = ColorSequence.new(Color3.fromRGB(90, 255, 140))
		sparkles.Rate = 35
		sparkles.Lifetime = NumberRange.new(0.4, 0.8)
		sparkles.Speed = NumberRange.new(2, 4)
		sparkles.SpreadAngle = Vector2.new(180, 180)
		sparkles.Size = NumberSequence.new(0.35)
		sparkles.Parent = folder
	end
	task.delay(seconds, function()
		if folder.Parent then folder:Destroy() end
		for _, suffix in ipairs({"_a0", "_a1"}) do
			local att = hrp:FindFirstChild(name .. suffix)
			if att then att:Destroy() end
		end
	end)
end
local function giveSpeed(player, humanoid, seconds)
	showEffect(player, humanoid, "speed", seconds)
	humanoid.WalkSpeed = 34
	player:SetAttribute("SpeedUntil", os.clock() + seconds)
	task.delay(seconds + 0.1, function()
		if humanoid.Parent and os.clock() >= (player:GetAttribute("SpeedUntil") or 0) then
			humanoid.WalkSpeed = 16
		end
	end)
end
local function giveJump(player, humanoid, seconds)
	showEffect(player, humanoid, "jump", seconds)
	humanoid.JumpPower = 90
	humanoid.JumpHeight = 15
	player:SetAttribute("JumpUntil", os.clock() + seconds)
	task.delay(seconds + 0.1, function()
		if humanoid.Parent and os.clock() >= (player:GetAttribute("JumpUntil") or 0) then
			humanoid.JumpPower = 50
			humanoid.JumpHeight = 7.2
		end
	end)
end

local function onPlatformTouched(floor, platform)
	return function(hit)
		local character = hit.Parent
		if not character then return end
		local player = Players:GetPlayerFromCharacter(character)
		if not player then return end
		local leaderstats = player:FindFirstChild("leaderstats")
		if not leaderstats then return end
		local stage = leaderstats:FindFirstChild("Floor")
		if stage and floor > stage.Value then
			stage.Value = floor
		end
		if floor % 10 == 0 and floor > (player:GetAttribute("CheckpointFloor") or 0) then
			player:SetAttribute("CheckpointFloor", floor)
			player:SetAttribute("CheckpointPos", platform.Position + Vector3.new(0, 3, 0))
		end
		if floor == TOTAL_FLOORS and winEmitter then
			winEmitter:Emit(180)
		end
	end
end

-- Work out every floor's position first: most floors turn gently
-- (small arc, no sharp camera turns); floors 4/5/6 of each 10 are a straight sprint
local floorPos = {}
local floorAngle = {}
do
	local angle = 0
	local pos = TOWER_POSITION + Vector3.new(TOWER_RADIUS, 2, 0)
	for floor = 1, TOTAL_FLOORS do
		local sprint = (floor % 10 == 4 or floor % 10 == 5 or floor % 10 == 6)
		if floor == 1 then
			pos = pos + Vector3.new(0, FLOOR_HEIGHT, 0)
		else
			if not sprint then angle = angle + ANGLE_STEP end
			local step = sprint and 12 or 10
			local dir = Vector3.new(-math.sin(angle), 0, math.cos(angle))
			pos = pos + dir * step + Vector3.new(0, FLOOR_HEIGHT, 0)
		end
		floorPos[floor] = pos
		floorAngle[floor] = angle
	end
end

for floor = 1, TOTAL_FLOORS do
	local angle = floorAngle[floor]
	local pos = floorPos[floor]
	local isSprint = (floor % 10 == 4 or floor % 10 == 5 or floor % 10 == 6)
	local isCheckpoint = (floor % 5 == 0)
	local isWin = (floor == TOTAL_FLOORS)

	local size
	if isWin then
		size = Vector3.new(16, 1, 16)
	elseif isCheckpoint then
		size = Vector3.new(15, 1, 15)
	else
		local s = 11.5 - (floor / TOTAL_FLOORS) * 2
		size = Vector3.new(s, 1, s)
	end

	local color, material
	if isWin then
		color = Color3.fromRGB(255, 200, 40)
		material = Enum.Material.Neon
	elseif isCheckpoint then
		color = Color3.fromRGB(255, 235, 120)
		material = Enum.Material.Neon
	else
		color = Color3.fromHSV(floor / TOTAL_FLOORS, 0.65, 1)
		material = (floor % 5 == 0) and Enum.Material.Neon or Enum.Material.SmoothPlastic
	end

	local platform = makePart(tower, size,
		CFrame.new(pos) * CFrame.Angles(0, -angle, 0),
		color, material, "Floor " .. floor)
	platform:SetAttribute("Floor", floor)
	platform.Touched:Connect(onPlatformTouched(floor, platform))

	-- normal floors: traps in other directions, real one has the white dot
	if not isCheckpoint and not isWin and not isSprint then
		if TRAPS_ENABLED then
			addRealMark(platform, floor)
		end
		local traps = trapCountForFloor(floor)
		-- traps sit SIDE BY SIDE with the real platform (same height,
		-- left/right of your path) - pick the right one!
		local heading = Vector3.new(-math.sin(angle), 0, math.cos(angle))
		local side = Vector3.new(-heading.Z, 0, heading.X)
		local offsets = {-16, 16, -32, 32}
		for t = 1, traps do
			local trapAngle = angle
			local trapPos = pos + side * offsets[t]
			local kind = (floor + t) % 3
			if kind == 0 then
				makeLavaTrap(trapPos, size, trapAngle)
			elseif kind == 1 then
				makeFakeTrap(trapPos, size, trapAngle, color)
			else
				makeIceTrap(trapPos, size, trapAngle)
			end
		end
	end

	if isCheckpoint and not isWin then
		makeSign(platform, "⭐ Floor " .. floor .. " - Checkpoint", Color3.fromRGB(255, 240, 170))
		local light = Instance.new("PointLight")
		light.Color = Color3.fromRGB(255, 220, 130)
		light.Range = 20
		light.Brightness = 1.5
		light.Parent = platform
		-- trampoline in the checkpoint corner - boing!
		local padPos = pos + Vector3.new(3.5, 0.8, 3.5)
		local pad = makePart(tower, Vector3.new(3, 0.6, 3), CFrame.new(padPos),
			Color3.fromRGB(255, 90, 200), Enum.Material.Neon, "Trampoline")
		pad.Touched:Connect(function(hit)
			local hrp = hit.Parent and hit.Parent:FindFirstChild("HumanoidRootPart")
			if hrp then
				local v = hrp.AssemblyLinearVelocity
				hrp.AssemblyLinearVelocity = Vector3.new(v.X, 85, v.Z)
			end
		end)
	end

	if isWin then
		makeSign(platform, "🏆 Floor 100! You win!", Color3.fromRGB(255, 215, 60))
		local light = Instance.new("PointLight")
		light.Color = Color3.fromRGB(255, 200, 80)
		light.Range = 35
		light.Brightness = 2.5
		light.Parent = platform
		winEmitter = Instance.new("ParticleEmitter")
		winEmitter.Color = ColorSequence.new({
			ColorSequenceKeypoint.new(0, Color3.fromRGB(255, 90, 120)),
			ColorSequenceKeypoint.new(0.5, Color3.fromRGB(255, 220, 80)),
			ColorSequenceKeypoint.new(1, Color3.fromRGB(90, 200, 255)),
		})
		winEmitter.Speed = NumberRange.new(25, 40)
		winEmitter.Lifetime = NumberRange.new(1.5, 2.5)
		winEmitter.SpreadAngle = Vector2.new(50, 50)
		winEmitter.Acceleration = Vector3.new(0, -25, 0)
		winEmitter.Rate = 0
		winEmitter.Parent = platform
	end

	-- first sprint floor has a speed pad - zoom!
	if floor % 10 == 4 and not isWin then
		makeSign(platform, "💨 Straight Sprint!", Color3.fromRGB(170, 240, 255))
		local pad = makePart(tower, Vector3.new(4, 0.5, 4),
			CFrame.new(pos + Vector3.new(0, 0.8, 0)),
			Color3.fromRGB(80, 200, 255), Enum.Material.Neon, "SpeedPad")
		pad.CanCollide = false
		pad.Touched:Connect(function(hit)
			local character = hit.Parent
			local player = character and Players:GetPlayerFromCharacter(character)
			local humanoid = character and character:FindFirstChildOfClass("Humanoid")
			if player and humanoid then giveSpeed(player, humanoid, 5) end
		end)
	end

	-- pickup orbs: ⚡speed / 🦘jump, they come back after a while
	if floor % 6 == 2 or floor % 6 == 5 then
		local isSpeed = (floor % 6 == 2)
		local orb = makePart(tower, Vector3.new(2, 2, 2),
			CFrame.new(pos + Vector3.new(0, 3.5, 0)),
			isSpeed and Color3.fromRGB(255, 220, 60) or Color3.fromRGB(90, 255, 140),
			Enum.Material.Neon, isSpeed and "⚡SpeedOrb" or "🦘JumpOrb")
		orb.Shape = Enum.PartType.Ball
		orb.CanCollide = false
		makeSign(orb, isSpeed and "⚡" or "🦘", Color3.fromRGB(255, 255, 255))
		table.insert(pickups, {part = orb, baseY = pos.Y + 3.5, phase = floor})
		local busy = false
		orb.Touched:Connect(function(hit)
			if busy then return end
			local character = hit.Parent
			local player = character and Players:GetPlayerFromCharacter(character)
			local humanoid = character and character:FindFirstChildOfClass("Humanoid")
			if not (player and humanoid) then return end
			busy = true
			if isSpeed then giveSpeed(player, humanoid, 6) else giveJump(player, humanoid, 8) end
			orb.Transparency = 1
			orb.CanTouch = false
			task.wait(15)
			orb.Transparency = 0
			orb.CanTouch = true
			busy = false
		end)
	end

	-- some real platforms slide sideways or bob up/down (traps stay still)
	if not isCheckpoint and not isSprint and not isWin then
		if floor % 5 == 3 then
			table.insert(movers, {part = platform, base = platform.CFrame,
				dir = Vector3.new(math.cos(angle), 0, math.sin(angle)), amp = 6, phase = floor})
		elseif floor % 8 == 5 then
			table.insert(movers, {part = platform, base = platform.CFrame,
				dir = Vector3.new(0, 1, 0), amp = 3.5, phase = floor})
		end
	end
end

RunService.Heartbeat:Connect(function()
	local t = os.clock()
	for _, m in ipairs(movers) do
		local offset = math.sin(t * 0.7 + m.phase) * (m.amp or 3)
		m.part.CFrame = m.base + m.dir * offset
	end
	for _, p in ipairs(pickups) do
		local pos = p.part.Position
		p.part.CFrame = CFrame.new(pos.X, p.baseY + math.sin(t * 2 + p.phase) * 0.5, pos.Z)
			* CFrame.Angles(0, t * 2 + p.phase, 0)
	end
end)

-- ===== Fancy decorations: clouds, floating islands, rainbow rings, stars =====
local deco = Instance.new("Folder")
deco.Name = "Decorations"
deco.Parent = tower

for _ = 1, 40 do
	local a = math.random() * math.pi * 2
	local r = math.random(42, 72)
	local y = math.random(8, 480)
	local center = TOWER_POSITION + Vector3.new(math.cos(a) * r, y, math.sin(a) * r)
	for _ = 1, math.random(3, 5) do
		local s = math.random(6, 13)
		local cloud = makePart(deco, Vector3.new(s, s * 0.55, s),
			CFrame.new(center + Vector3.new(math.random(-5, 5), math.random(-1, 1), math.random(-5, 5))),
			Color3.fromRGB(255, 255, 255), Enum.Material.SmoothPlastic, "Cloud")
		cloud.Shape = Enum.PartType.Ball
		cloud.Transparency = 0.35
		cloud.CanCollide = false
	end
end

for floor = 12, 96, 12 do
	local a = floor * 0.55 + 2.2
	local pos = TOWER_POSITION + Vector3.new(math.cos(a) * 48, 2 + floor * FLOOR_HEIGHT, math.sin(a) * 48)
	local island = makePart(deco, Vector3.new(10, 4, 10),
		CFrame.new(pos) * CFrame.Angles(math.pi, 0, 0),
		Color3.fromRGB(110, 200, 110), Enum.Material.Grass, "FloatingIsland")
	island.Shape = Enum.PartType.Wedge
	local trunk = makePart(deco, Vector3.new(1.4, 5, 1.4),
		CFrame.new(pos + Vector3.new(0, 4.5, 0)) * CFrame.Angles(0, 0, math.rad(90)),
		Color3.fromRGB(130, 90, 60), Enum.Material.Wood, "Trunk")
	trunk.Shape = Enum.PartType.Cylinder
	local leaves = makePart(deco, Vector3.new(6, 6, 6),
		CFrame.new(pos + Vector3.new(0, 9, 0)),
		Color3.fromRGB(70, 190, 90), Enum.Material.Grass, "Leaves")
	leaves.Shape = Enum.PartType.Ball
	leaves.CanCollide = false
	local crystal = makePart(deco, Vector3.new(1.2, 3.5, 1.2),
		CFrame.new(pos + Vector3.new(3, 3.5, 2)) * CFrame.Angles(0, 0, math.rad(20)),
		Color3.fromHSV(floor / TOTAL_FLOORS, 0.8, 1), Enum.Material.Neon, "Crystal")
	crystal.CanCollide = false
end

for ringFloor = 25, 100, 25 do
	local y = 2 + ringFloor * FLOOR_HEIGHT
	for i = 0, 23 do
		local a = i / 24 * math.pi * 2
		local pos = TOWER_POSITION + Vector3.new(math.cos(a) * 40, y, math.sin(a) * 40)
		local seg = makePart(deco, Vector3.new(5.5, 0.8, 0.8),
			CFrame.new(pos) * CFrame.Angles(0, -a + math.pi / 2, 0),
			Color3.fromHSV(i / 24, 0.75, 1), Enum.Material.Neon, "RainbowRing")
		seg.CanCollide = false
	end
end

for _ = 1, 90 do
	local a = math.random() * math.pi * 2
	local r = math.random(42, 95)
	local y = math.random(300, 560)
	local s = math.random(1, 2.4)
	local star = makePart(deco, Vector3.new(s, s, s),
		CFrame.new(TOWER_POSITION + Vector3.new(math.cos(a) * r, y, math.sin(a) * r)),
		Color3.fromRGB(255, 250, 200), Enum.Material.Neon, "Star")
	star.Shape = Enum.PartType.Ball
	star.CanCollide = false
end

local moon = makePart(deco, Vector3.new(26, 26, 26),
	CFrame.new(TOWER_POSITION + Vector3.new(-120, 540, -160)),
	Color3.fromRGB(245, 245, 220), Enum.Material.Neon, "Moon")
moon.Shape = Enum.PartType.Ball
moon.CanCollide = false

-- ===== Push tool: click to launch your friends! =====
if not StarterPack:FindFirstChild("Push Tool") then
	local tool = Instance.new("Tool")
	tool.Name = "Push Tool"
	tool.ToolTip = "Click to push your friends!"
	tool.CanBeDropped = false
	local handle = Instance.new("Part")
	handle.Name = "Handle"
	handle.Size = Vector3.new(1, 1, 2)
	handle.Color = Color3.fromRGB(255, 140, 40)
	handle.Material = Enum.Material.Neon
	handle.Parent = tool
	tool.Parent = StarterPack
end

local function hookPushTool(player, tool)
	if tool.Name ~= "Push Tool" or tool:GetAttribute("Hooked") then return end
	tool:SetAttribute("Hooked", true)
	tool.Activated:Connect(function()
		local now = os.clock()
		if now - (player:GetAttribute("LastPush") or 0) < 1 then return end
		player:SetAttribute("LastPush", now)
		local myHrp = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
		if not myHrp then return end
		for _, other in ipairs(Players:GetPlayers()) do
			if other ~= player and other.Character then
				local hrp = other.Character:FindFirstChild("HumanoidRootPart")
				if hrp then
					local diff = hrp.Position - myHrp.Position
					local flat = Vector3.new(diff.X, 0, diff.Z)
					if flat.Magnitude < 10 and flat.Magnitude > 0.1
						and flat.Unit:Dot(myHrp.CFrame.LookVector) > 0 then
						local bv = Instance.new("BodyVelocity")
						bv.MaxForce = Vector3.new(1e6, 1e6, 1e6)
						bv.Velocity = flat.Unit * 60 + Vector3.new(0, 35, 0)
						bv.Parent = hrp
						Debris:AddItem(bv, 0.25)
					end
				end
			end
		end
	end)
end

-- ===== Players: floor counter and checkpoints =====
local function teleportToCheckpoint(player)
	local character = player.Character
	local hrp = character and character:WaitForChild("HumanoidRootPart", 5)
	if not hrp then return end
	local pos = player:GetAttribute("CheckpointPos") or (startPos + Vector3.new(0, 4, 0))
	hrp.CFrame = CFrame.new(pos)
	hrp.AssemblyLinearVelocity = Vector3.zero
end

local function setupPlayer(player)
	player.RespawnLocation = spawn
	local oldStats = player:FindFirstChild("leaderstats")
	if oldStats then oldStats:Destroy() end
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats"
	leaderstats.Parent = player
	local stage = Instance.new("IntValue")
	stage.Name = "Floor"
	stage.Value = 0
	stage.Parent = leaderstats
	player:SetAttribute("CheckpointFloor", 0)
	player:SetAttribute("CheckpointPos", startPos + Vector3.new(0, 4, 0))
	player.CharacterAdded:Connect(function()
		task.wait(0.2)
		teleportToCheckpoint(player)
	end)
	local backpack = player:WaitForChild("Backpack")
	backpack.ChildAdded:Connect(function(child)
		hookPushTool(player, child)
	end)
	for _, child in ipairs(backpack:GetChildren()) do
		hookPushTool(player, child)
	end
	-- already in the game (script re-run)? bring them to the start right away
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

-- Falling does NOT force you back: climb back, press R, or tap the button.
-- Only falling into the void sends you back automatically, so nobody gets stuck.
task.spawn(function()
	while true do
		task.wait(0.5)
		for _, player in ipairs(Players:GetPlayers()) do
			local hrp = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			local cp = player:GetAttribute("CheckpointPos")
			if hrp and (hrp.Position.Y < -30 or (cp and hrp.Position.Y < cp.Y - 18)) then
				teleportToCheckpoint(player)
			end
		end
	end
end)

-- Standing on lava always burns (checked every 0.2s, not just on touch)
task.spawn(function()
	local params = RaycastParams.new()
	params.FilterType = Enum.RaycastFilterType.Exclude
	while true do
		task.wait(0.2)
		for _, player in ipairs(Players:GetPlayers()) do
			local character = player.Character
			local hrp = character and character:FindFirstChild("HumanoidRootPart")
			local humanoid = character and character:FindFirstChildOfClass("Humanoid")
			if hrp and humanoid and humanoid.Health > 0 then
				params.FilterDescendantsInstances = {character}
				local hit = workspace:Raycast(hrp.Position, Vector3.new(0, -4.5, 0), params)
				if hit and hit.Instance.Name == "🔥Lava" then
					humanoid.Health = 0
				end
			end
		end
	end
end)

-- Press R to go back to your checkpoint (respawn)
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local StarterPlayer = game:GetService("StarterPlayer")
local respawnEvent = ReplicatedStorage:FindFirstChild("BackToCheckpoint")
if not respawnEvent then
	respawnEvent = Instance.new("RemoteEvent")
	respawnEvent.Name = "BackToCheckpoint"
	respawnEvent.Parent = ReplicatedStorage
end
respawnEvent.OnServerEvent:Connect(function(player)
	teleportToCheckpoint(player)
end)
-- Keyboard input runs on the player's computer, so we add a small LocalScript
-- (works in Studio; if the game is published later, R/button may not work,
--   but dying/void respawn is server logic and always works)
pcall(function()
	local scripts = StarterPlayer:WaitForChild("StarterPlayerScripts")
	local oldLocal = scripts:FindFirstChild("CheckpointButton")
	if oldLocal then oldLocal:Destroy() end
	local localScript = Instance.new("LocalScript")
	localScript.Name = "CheckpointButton"
	localScript.Source = [[
local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local player = game:GetService("Players").LocalPlayer
local function goBack()
	ReplicatedStorage:WaitForChild("BackToCheckpoint"):FireServer()
end
UserInputService.InputBegan:Connect(function(input, processed)
	if processed then return end
	if input.KeyCode == Enum.KeyCode.R then goBack() end
end)
-- big button at bottom right - tap to go back (works on phone/tablet too)
local gui = Instance.new("ScreenGui")
gui.Name = "CheckpointButtonGui"
gui.ResetOnSpawn = false
local button = Instance.new("TextButton")
button.Size = UDim2.new(0, 190, 0, 56)
button.Position = UDim2.new(1, -206, 1, -72)
button.BackgroundColor3 = Color3.fromRGB(255, 170, 40)
button.TextColor3 = Color3.fromRGB(255, 255, 255)
button.Font = Enum.Font.FredokaOne
button.TextScaled = true
button.Text = "⭐ Checkpoint (R)"
local corner = Instance.new("UICorner")
corner.CornerRadius = UDim.new(0, 16)
corner.Parent = button
button.Parent = gui
button.MouseButton1Click:Connect(goBack)
gui.Parent = player:WaitForChild("PlayerGui")
]]
	localScript.Parent = scripts
end)

print("🌈 Parkour 100 is ready! Watch for lava and fake platforms - press Play!")
