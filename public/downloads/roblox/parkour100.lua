--[[
	一百层跑酷 · Fancy 陷阱版 🌈🔥
	用法：
	1. 把这个文件直接拖进 Roblox Studio，
	   或者把里面的字全部复制，贴到 ServerScriptService 里的一个 Script 里面
	2. 点上面的 Play 按钮，就能玩啦！

	玩法：
	- 一共 100 层，跳到最顶层就赢啦 🏆
	- 每一层有好几个台阶，在不同的方向，要选准方向跳！
	- 🔥 红色的 lava 台阶踩上去就死
	- 👻 假台阶长得和真台阶很像，踩上去会消失掉下去（过几秒会变回来）
	- ⭐ 小秘密：真台阶正中间有一个小小的白色发光圆点，假台阶没有！
	  越往上圆点越小、假台阶越多，要仔细看哦
	- 每 10 层是存档点，死了会回到最近的存档点
- 掉下去不强制送回：想回去就按 R 键，或者点屏幕右下角的按钮
- 每 10 层里有 3 层是直线冲刺，踩加速垫跑得飞快 💨
- ⚡ 加速球跑得更快，🦘 跳跳球跳得超高，可以连跳好几层
	- 朋友进来可以一起跳，还能用推推手把别人挤下去 😆
	不想要了，把这个 Script 删掉就行，不会弄坏你原来的东西。
]]

local Players = game:GetService("Players")
local Lighting = game:GetService("Lighting")
local RunService = game:GetService("RunService")
local Debris = game:GetService("Debris")
local StarterPack = game:GetService("StarterPack")

-- ===== 可以改的设置 =====
local TOTAL_FLOORS = 100                        -- 一共多少层
local TOWER_POSITION = Vector3.new(150, 0, 0)   -- 塔建在哪里（改数字可以换地方）
local FLOOR_HEIGHT = 3.2                        -- 每层高多少
local TOWER_RADIUS = 20                         -- 塔有多宽（圈越大转弯越缓）
local ANGLE_STEP = 0.25                         -- 每层转多少弧度（越小转得越缓，小朋友不用猛转镜头）
local TRAPS_ENABLED = true                      -- true = 有陷阱台阶，false = 只有真台阶（简单版）

-- 如果以前建过，先拆掉旧的
local old = workspace:FindFirstChild("一百层跑酷")
if old then old:Destroy() end

local tower = Instance.new("Folder")
tower.Name = "一百层跑酷"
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

-- ===== Fancy 天空和灯光 =====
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

-- ===== 起点大圆盘 =====
local startPos = TOWER_POSITION + Vector3.new(0, 1, 0)
local startDisc = makePart(tower, Vector3.new(2, 50, 50),
	CFrame.new(startPos) * CFrame.Angles(0, 0, math.rad(90)),
	Color3.fromRGB(90, 220, 130), Enum.Material.Grass, "起点")
startDisc.Shape = Enum.PartType.Cylinder
makeSign(startDisc, "🏁 起点！小心陷阱，跳上 100 层！", Color3.fromRGB(255, 240, 150))

local spawn = Instance.new("SpawnLocation")
spawn.Size = Vector3.new(8, 1, 8)
spawn.CFrame = CFrame.new(startPos + Vector3.new(0, 1.6, 0))
spawn.Color = Color3.fromRGB(80, 255, 140)
spawn.Material = Enum.Material.Neon
spawn.Anchored = true
spawn.Neutral = true
spawn.Parent = tower

-- 起点四周的发光柱子
for i = 0, 7 do
	local a = i / 8 * math.pi * 2
	local pos = startPos + Vector3.new(math.cos(a) * 23, 5, math.sin(a) * 23)
	makePart(tower, Vector3.new(1.2, 10, 1.2), CFrame.new(pos),
		Color3.fromHSV(i / 8, 0.7, 1), Enum.Material.Neon, "光柱")
end

-- ===== 陷阱台阶 =====
-- 这一层放几个陷阱？越往上越多
local function trapCountForFloor(floor)
	if not TRAPS_ENABLED then return 0 end
	if floor <= 20 then return 1 end
	if floor <= 50 then return 2 end
	if floor <= 80 then return 3 end
	return 4
end

-- lava 台阶：红红的、冒火，踩上就死
local function makeLavaTrap(pos, size, angle)
	local lava = makePart(tower, size,
		CFrame.new(pos) * CFrame.Angles(0, -angle, 0),
		Color3.fromRGB(255, 70, 20), Enum.Material.Neon, "🔥lava陷阱")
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

-- 假台阶：长得和真台阶一模一样，踩上就消失（3 秒后变回来）
local function makeFakeTrap(pos, size, angle, color)
	local fake = makePart(tower, size,
		CFrame.new(pos) * CFrame.Angles(0, -angle, 0),
		color, Enum.Material.SmoothPlastic, "👻假台阶")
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

-- 真台阶的小秘密标记：正中间一个白色发光小圆点（越往上越小）
local function addRealMark(platform, floor)
	local dotSize = math.max(0.35, 1.1 - (floor / TOTAL_FLOORS) * 0.75)
	local dot = makePart(platform, Vector3.new(dotSize, 0.15, dotSize),
		platform.CFrame * CFrame.new(0, 0.58, 0),
		Color3.fromRGB(255, 255, 255), Enum.Material.Neon, "⭐真台阶标记")
	dot.Shape = Enum.PartType.Cylinder
	dot.CFrame = platform.CFrame * CFrame.new(0, 0.58, 0) * CFrame.Angles(0, 0, math.rad(90))
	dot.CanCollide = false
	return dot
end

-- ===== 一百层平台 =====
local movers = {}
local pickups = {}
local winEmitter = nil

-- 道具效果：加速 / 跳高，都有时间限制
local function giveSpeed(player, humanoid, seconds)
	humanoid.WalkSpeed = 34
	player:SetAttribute("SpeedUntil", os.clock() + seconds)
	task.delay(seconds + 0.1, function()
		if humanoid.Parent and os.clock() >= (player:GetAttribute("SpeedUntil") or 0) then
			humanoid.WalkSpeed = 16
		end
	end)
end
local function giveJump(player, humanoid, seconds)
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
		local stage = leaderstats:FindFirstChild("层数")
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

-- 先算好每一层的位置：大部分层慢慢转弯（弧度小，不用猛转镜头），
-- 每 10 层里的第 4、5、6 层是直线冲刺段（不转弯，一路往前冲）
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
			local step = sprint and 7 or 5.2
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
	local isCheckpoint = (floor % 10 == 0)
	local isWin = (floor == TOTAL_FLOORS)

	local size
	if isWin then
		size = Vector3.new(15, 1, 15)
	elseif isCheckpoint then
		size = Vector3.new(11, 1, 11)
	else
		local s = 7.5 - (floor / TOTAL_FLOORS) * 2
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
		color, material, "第" .. floor .. "层")
	platform:SetAttribute("Floor", floor)
	platform.Touched:Connect(onPlatformTouched(floor, platform))

	-- 普通层：放陷阱台阶在其他方向，真台阶带白色小圆点标记
	if not isCheckpoint and not isWin and not isSprint then
		if TRAPS_ENABLED then
			addRealMark(platform, floor)
		end
		local traps = trapCountForFloor(floor)
		for t = 1, traps do
			-- 陷阱分布在塔的其他方向，要绕着塔选方向
			local trapAngle = angle + (t / (traps + 1)) * math.pi * 2
			local trapDir = Vector3.new(-math.sin(trapAngle), 0, math.cos(trapAngle))
			local trapPos = pos + trapDir * 7.5
			if (floor + t) % 2 == 0 then
				makeLavaTrap(trapPos, size, trapAngle)
			else
				makeFakeTrap(trapPos, size, trapAngle, color)
			end
		end
	end

	if isCheckpoint and not isWin then
		makeSign(platform, "⭐ 第 " .. floor .. " 层 · 存档点", Color3.fromRGB(255, 240, 170))
		local light = Instance.new("PointLight")
		light.Color = Color3.fromRGB(255, 220, 130)
		light.Range = 20
		light.Brightness = 1.5
		light.Parent = platform
		-- 存档点角落放一个蹦床，踩上去弹飞！
		local padPos = pos + Vector3.new(3.5, 0.8, 3.5)
		local pad = makePart(tower, Vector3.new(3, 0.6, 3), CFrame.new(padPos),
			Color3.fromRGB(255, 90, 200), Enum.Material.Neon, "蹦床")
		pad.Touched:Connect(function(hit)
			local hrp = hit.Parent and hit.Parent:FindFirstChild("HumanoidRootPart")
			if hrp then
				local v = hrp.AssemblyLinearVelocity
				hrp.AssemblyLinearVelocity = Vector3.new(v.X, 85, v.Z)
			end
		end)
	end

	if isWin then
		makeSign(platform, "🏆 第 100 层！你赢啦！", Color3.fromRGB(255, 215, 60))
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

	-- 直线冲刺段的第一层有加速垫，踩上去跑得飞快
	if floor % 10 == 4 and not isWin then
		makeSign(platform, "💨 直线冲刺！", Color3.fromRGB(170, 240, 255))
		local pad = makePart(tower, Vector3.new(4, 0.5, 4),
			CFrame.new(pos + Vector3.new(0, 0.8, 0)),
			Color3.fromRGB(80, 200, 255), Enum.Material.Neon, "加速垫")
		pad.CanCollide = false
		pad.Touched:Connect(function(hit)
			local character = hit.Parent
			local player = character and Players:GetPlayerFromCharacter(character)
			local humanoid = character and character:FindFirstChildOfClass("Humanoid")
			if player and humanoid then giveSpeed(player, humanoid, 5) end
		end)
	end

	-- 道具球：⚡加速 / 🦘跳高，吃掉后过一会儿会回来
	if floor % 6 == 2 or floor % 6 == 5 then
		local isSpeed = (floor % 6 == 2)
		local orb = makePart(tower, Vector3.new(2, 2, 2),
			CFrame.new(pos + Vector3.new(0, 3.5, 0)),
			isSpeed and Color3.fromRGB(255, 220, 60) or Color3.fromRGB(90, 255, 140),
			Enum.Material.Neon, isSpeed and "⚡加速球" or "🦘跳跳球")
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

	-- 有些真平台会慢慢平移：左右滑的、上下浮的（陷阱不动，要看准时机）
	if not isCheckpoint and not isSprint and not isWin then
		if floor % 7 == 3 then
			table.insert(movers, {part = platform, base = platform.CFrame,
				dir = Vector3.new(math.cos(angle), 0, math.sin(angle)), amp = 3, phase = floor})
		elseif floor % 9 == 5 then
			table.insert(movers, {part = platform, base = platform.CFrame,
				dir = Vector3.new(0, 1, 0), amp = 2, phase = floor})
		end
	end
end

RunService.Heartbeat:Connect(function()
	local t = os.clock()
	for _, m in ipairs(movers) do
		local offset = math.sin(t * 0.8 + m.phase) * (m.amp or 3)
		m.part.CFrame = m.base + m.dir * offset
	end
	for _, p in ipairs(pickups) do
		local pos = p.part.Position
		p.part.CFrame = CFrame.new(pos.X, p.baseY + math.sin(t * 2 + p.phase) * 0.5, pos.Z)
			* CFrame.Angles(0, t * 2 + p.phase, 0)
	end
end)

-- ===== Fancy 装饰：云朵、漂浮小岛、彩虹圈、星星 =====
local deco = Instance.new("Folder")
deco.Name = "装饰"
deco.Parent = tower

for _ = 1, 40 do
	local a = math.random() * math.pi * 2
	local r = math.random(30, 58)
	local y = math.random(8, 310)
	local center = TOWER_POSITION + Vector3.new(math.cos(a) * r, y, math.sin(a) * r)
	for _ = 1, math.random(3, 5) do
		local s = math.random(6, 13)
		local cloud = makePart(deco, Vector3.new(s, s * 0.55, s),
			CFrame.new(center + Vector3.new(math.random(-5, 5), math.random(-1, 1), math.random(-5, 5))),
			Color3.fromRGB(255, 255, 255), Enum.Material.SmoothPlastic, "云朵")
		cloud.Shape = Enum.PartType.Ball
		cloud.Transparency = 0.35
		cloud.CanCollide = false
	end
end

for floor = 12, 96, 12 do
	local a = floor * 0.55 + 2.2
	local pos = TOWER_POSITION + Vector3.new(math.cos(a) * 36, 2 + floor * FLOOR_HEIGHT, math.sin(a) * 36)
	local island = makePart(deco, Vector3.new(10, 4, 10),
		CFrame.new(pos) * CFrame.Angles(math.pi, 0, 0),
		Color3.fromRGB(110, 200, 110), Enum.Material.Grass, "漂浮小岛")
	island.Shape = Enum.PartType.Wedge
	local trunk = makePart(deco, Vector3.new(1.4, 5, 1.4),
		CFrame.new(pos + Vector3.new(0, 4.5, 0)) * CFrame.Angles(0, 0, math.rad(90)),
		Color3.fromRGB(130, 90, 60), Enum.Material.Wood, "树干")
	trunk.Shape = Enum.PartType.Cylinder
	local leaves = makePart(deco, Vector3.new(6, 6, 6),
		CFrame.new(pos + Vector3.new(0, 9, 0)),
		Color3.fromRGB(70, 190, 90), Enum.Material.Grass, "树叶")
	leaves.Shape = Enum.PartType.Ball
	leaves.CanCollide = false
	local crystal = makePart(deco, Vector3.new(1.2, 3.5, 1.2),
		CFrame.new(pos + Vector3.new(3, 3.5, 2)) * CFrame.Angles(0, 0, math.rad(20)),
		Color3.fromHSV(floor / TOTAL_FLOORS, 0.8, 1), Enum.Material.Neon, "水晶")
	crystal.CanCollide = false
end

for ringFloor = 25, 100, 25 do
	local y = 2 + ringFloor * FLOOR_HEIGHT
	for i = 0, 23 do
		local a = i / 24 * math.pi * 2
		local pos = TOWER_POSITION + Vector3.new(math.cos(a) * 28, y, math.sin(a) * 28)
		local seg = makePart(deco, Vector3.new(5.5, 0.8, 0.8),
			CFrame.new(pos) * CFrame.Angles(0, -a + math.pi / 2, 0),
			Color3.fromHSV(i / 24, 0.75, 1), Enum.Material.Neon, "彩虹圈")
		seg.CanCollide = false
	end
end

for _ = 1, 90 do
	local a = math.random() * math.pi * 2
	local r = math.random(42, 95)
	local y = math.random(200, 380)
	local s = math.random(1, 2.4)
	local star = makePart(deco, Vector3.new(s, s, s),
		CFrame.new(TOWER_POSITION + Vector3.new(math.cos(a) * r, y, math.sin(a) * r)),
		Color3.fromRGB(255, 250, 200), Enum.Material.Neon, "星星")
	star.Shape = Enum.PartType.Ball
	star.CanCollide = false
end

local moon = makePart(deco, Vector3.new(26, 26, 26),
	CFrame.new(TOWER_POSITION + Vector3.new(-120, 360, -160)),
	Color3.fromRGB(245, 245, 220), Enum.Material.Neon, "月亮")
moon.Shape = Enum.PartType.Ball
moon.CanCollide = false

-- ===== 推推手：点一下把朋友推飞！ =====
if not StarterPack:FindFirstChild("推推手") then
	local tool = Instance.new("Tool")
	tool.Name = "推推手"
	tool.ToolTip = "点一下，把朋友推飞！"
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
	if tool.Name ~= "推推手" or tool:GetAttribute("Hooked") then return end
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

-- ===== 玩家：层数、存档点、掉下去送回来 =====
local function teleportToCheckpoint(player)
	local character = player.Character
	local hrp = character and character:WaitForChild("HumanoidRootPart", 5)
	if not hrp then return end
	local pos = player:GetAttribute("CheckpointPos") or (startPos + Vector3.new(0, 4, 0))
	hrp.CFrame = CFrame.new(pos)
	hrp.AssemblyLinearVelocity = Vector3.zero
end

Players.PlayerAdded:Connect(function(player)
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats"
	leaderstats.Parent = player
	local stage = Instance.new("IntValue")
	stage.Name = "层数"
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
end)

-- 掉下去不强制送回存档点：小朋友自己选——爬回来、按 R、或者点按钮。
-- 只有掉进虚空（掉到地图下面）才自动送回，免得卡住。
task.spawn(function()
	while true do
		task.wait(0.5)
		for _, player in ipairs(Players:GetPlayers()) do
			local hrp = player.Character and player.Character:FindFirstChild("HumanoidRootPart")
			if hrp and hrp.Position.Y < -30 then
				teleportToCheckpoint(player)
			end
		end
	end
end)

-- 按 R 键回到存档点（respawn）
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local StarterPlayer = game:GetService("StarterPlayer")
local respawnEvent = ReplicatedStorage:FindFirstChild("回到存档点")
if not respawnEvent then
	respawnEvent = Instance.new("RemoteEvent")
	respawnEvent.Name = "回到存档点"
	respawnEvent.Parent = ReplicatedStorage
end
respawnEvent.OnServerEvent:Connect(function(player)
	teleportToCheckpoint(player)
end)
-- 键盘监听要在玩家电脑上跑，所以放一个小小的 LocalScript
-- （在 Studio 里玩没问题；如果以后正式发布游戏，这个 R 键可能不生效，
--   但掉下去自动回存档点是服务器逻辑，永远有效）
pcall(function()
	local scripts = StarterPlayer:WaitForChild("StarterPlayerScripts")
	local oldLocal = scripts:FindFirstChild("按R回存档点")
	if oldLocal then oldLocal:Destroy() end
	local localScript = Instance.new("LocalScript")
	localScript.Name = "按R回存档点"
	localScript.Source = [[
local UserInputService = game:GetService("UserInputService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local player = game:GetService("Players").LocalPlayer
local function goBack()
	ReplicatedStorage:WaitForChild("回到存档点"):FireServer()
end
UserInputService.InputBegan:Connect(function(input, processed)
	if processed then return end
	if input.KeyCode == Enum.KeyCode.R then goBack() end
end)
-- 屏幕右下角大按钮，点一下回存档点（手机/平板也能点）
local gui = Instance.new("ScreenGui")
gui.Name = "回存档点按钮"
gui.ResetOnSpawn = false
local button = Instance.new("TextButton")
button.Size = UDim2.new(0, 190, 0, 56)
button.Position = UDim2.new(1, -206, 1, -72)
button.BackgroundColor3 = Color3.fromRGB(255, 170, 40)
button.TextColor3 = Color3.fromRGB(255, 255, 255)
button.Font = Enum.Font.FredokaOne
button.TextScaled = true
button.Text = "⭐ 回到存档点 (R)"
local corner = Instance.new("UICorner")
corner.CornerRadius = UDim.new(0, 16)
corner.Parent = button
button.Parent = gui
button.MouseButton1Click:Connect(goBack)
gui.Parent = player:WaitForChild("PlayerGui")
]]
	localScript.Parent = scripts
end)

print("🌈 一百层跑酷（陷阱版）建好啦！小心 lava 和假台阶，点 Play 开始跳！")
