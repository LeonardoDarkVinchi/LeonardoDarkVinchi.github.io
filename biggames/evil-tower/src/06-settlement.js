    /* ==================== [MODULE 6: SETTLEMENT, RUNIC FORGE, KITCHEN & EXPEDITIONS] ==================== */
    EvilTowerModules.Settlement = (() => {
      const { Data, Formulas } = EvilTowerModules;

      class SettlementSystem {
        constructor(state, audio, notifyFn) {
          this.state = state;
          this.audio = audio;
          this.notify = notifyFn || (() => {});
        }

        getStorageCap() {
          const barnLvl = this.state.settlement.buildings.barn || 0;
          return 40 + barnLvl * 40;
        }

        getMaxPlots() {
          const farmLvl = this.state.settlement.buildings.farm || 1;
          return Math.min(12, 2 + farmLvl * 2);
        }

        getMaxAnimals() {
          const penLvl = this.state.settlement.buildings.pen || 0;
          return 2 + penLvl * 2;
        }

        getHourlyTradeQuota() {
          const tpLvl = this.state.settlement.buildings.trade_post || 0;
          return 25 + tpLvl * 15;
        }

        getRemainingQuota() {
          const q = this.state.settlement.quota;
          const now = Date.now();
          if (now - (q.windowStart || 0) >= 3600000) {
            q.windowStart = now;
            q.earnedGold = 0;
          }
          return Math.max(0, this.getHourlyTradeQuota() - (q.earnedGold || 0));
        }

        tick(dt) {
          const s = this.state.settlement;
          const cap = this.getStorageCap();
          const sawLvl = s.buildings.sawmill || 0;
          const quaLvl = s.buildings.quarry || 0;
          if (sawLvl > 0 && s.resources.wood < cap) {
            s.resources.wood = Math.min(cap, s.resources.wood + dt * (0.08 * sawLvl));
          }
          if (quaLvl > 0 && s.resources.stone < cap) {
            s.resources.stone = Math.min(cap, s.resources.stone + dt * (0.06 * quaLvl));
          }
          const maxP = this.getMaxPlots();
          while (s.plots.length < maxP) {
            s.plots.push({ id: s.plots.length, cropId: null, plantedAt: 0 });
          }
          const now=Date.now();
          if (now >= (s.caravan.nextArrivalAt || 0)) {
            s.caravan.nextArrivalAt = now + 1800000;
            s.caravan.active = true;
            s.caravan.lotteryBought = 0;
            this.audio?.playSfx('caravan_arrive');
            this.notify('🐪 В поселение прибыл таинственный Караван!');
          }
        }

        plantCrop(plotId, cropId) {
          const s = this.state.settlement;
          const plot = s.plots[plotId];
          if (!plot || plot.cropId) return false;
          if ((s.seeds[cropId] || 0) <= 0) {
            this.notify('🌱 Нет семян! Купите их на ферме.');
            return false;
          }
          s.seeds[cropId]--;
          plot.cropId = cropId;
          plot.plantedAt = Date.now();
          this.audio?.playSfx('plant');
          return true;
        }

        harvestPlot(plotId) {
          const s = this.state.settlement;
          const plot = s.plots[plotId];
          if (!plot || !plot.cropId) return false;
          const crop = Data.CROPS.find(c => c.id === plot.cropId);
          if (!crop) return false;
          const farmLvl = s.buildings.farm || 1;
          const speedMult = 1 + (farmLvl - 1) * 0.08;
          const elapsed = (Date.now() - plot.plantedAt) / 1000;
          if (elapsed < crop.growSec / speedMult) {
            this.notify('⏳ Урожай ещё созревает.');
            return false;
          }
          const cap = this.getStorageCap();
          const item=crop.isFeed?'feed':crop.isHerb?'herbs':crop.isLotus?'lotus':crop.isPumpkin?'pumpkin':crop.isMint?'mint':'food';
          if((s.resources[item]||0)+crop.yieldQty>cap){
            this.notify('В амбаре мало места. Урожай остался на грядке.');
            return false;
          }
          let label = 'еды';
          if (crop.isFeed) {
            s.resources.feed = Math.min(cap, (s.resources.feed || 0) + crop.yieldQty);
            label = 'корма';
          } else if (crop.isHerb) {
            s.resources.herbs = Math.min(cap, (s.resources.herbs || 0) + crop.yieldQty);
            label = 'Сон-травы';
          } else if (crop.isLotus) {
            s.resources.lotus = Math.min(cap, (s.resources.lotus || 0) + crop.yieldQty);
            label = 'Лунного лотоса';
          } else if (crop.isPumpkin) {
            s.resources.pumpkin = Math.min(cap, (s.resources.pumpkin || 0) + crop.yieldQty);
            label = 'Кровавой тыквы';
          } else if (crop.isMint) {
            s.resources.mint = Math.min(cap, (s.resources.mint || 0) + crop.yieldQty);
            label = 'Лунной мяты';
          } else {
            s.resources.food = Math.min(cap, (s.resources.food || 0) + crop.yieldQty);
          }
          plot.cropId = null;
          plot.plantedAt = 0;
          this.state.stats.harvests = (this.state.stats.harvests || 0) + 1;
          this.audio?.playSfx('harvest');
          this.notify(`🌾 Собрано: +${crop.yieldQty} ${label}!`);
          return true;
        }

        buySeed(cropId, qty = 1) {
          const crop = Data.CROPS.find(c => c.id === cropId);
          if (!crop) return false;
          const cost = crop.seedCost * qty;
          if (this.state.gold < cost) {
            this.notify('🪙 Недостаточно золота!');
            return false;
          }
          this.state.gold -= cost;
          this.state.settlement.seeds[cropId] = (this.state.settlement.seeds[cropId] || 0) + qty;
          this.audio?.playSfx('coin');
          return true;
        }

        forgeRelic(slot, rng) {
          const res = this.state.settlement.resources;
          const cost = { wood: 12, stone: 10, wool: 2, shards: 3 };
          if ((res.wood || 0) < cost.wood || (res.stone || 0) < cost.stone || (res.wool || 0) < cost.wool || (this.state.shards || 0) < cost.shards) {
            this.notify(`⚒️ Нужно: ${cost.wood}🪵, ${cost.stone}🪨, ${cost.wool}🧶 и ${cost.shards}🔮!`);
            return null;
          }
          res.wood -= cost.wood;
          res.stone -= cost.stone;
          this.unloadCargo();
          res.wool -= cost.wool;
          this.state.shards -= cost.shards;

          const templates = Data.RELIC_BASE_TEMPLATES.filter(t => t.slot === slot);
          const tpl = rng.pick(templates) || templates[0];
          const rarity = rng.weightedPick(
            [{ r: 'rare', w: 55 }, { r: 'epic', w: 33 }, { r: 'legendary', w: 12 }],
            x => x.w
          )?.r || 'rare';

          const affixCount = rarity === 'legendary' ? 2 : 1;
          const pool = [...Data.RELIC_AFFIX_POOL];
          const affixes = [];
          while (affixes.length < affixCount && pool.length > 0) {
            const idx = rng.int(0, pool.length - 1);
            affixes.push(pool.splice(idx, 1)[0]);
          }

          const relic = {
            uid: 'rel_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            slot: tpl.slot,
            templateId: tpl.templateId,
            name: tpl.name,
            icon: tpl.icon,
            rarity,
            baseStats: { ...tpl.baseStats },
            effectDesc: tpl.effectDesc,
            affixes
          };
          this.state.relicInventory.push(relic);
          if (!this.state.equippedRelics[slot]) {
            this.state.equippedRelics[slot] = relic.uid;
          }
          this.audio?.playSfx('fusion');
          this.notify(`⚒️ Выкована реликвия: ${relic.icon} ${relic.name}!`);
          return relic;
        }

        reforgeRelic(uid, rng) {
          const relic = this.state.relicInventory.find(r => r.uid === uid);
          if (!relic) return false;
          const res = this.state.settlement.resources;
          if ((res.wool || 0) < 1 || (res.stone || 0) < 5 || (this.state.shards || 0) < 2) {
            this.notify('⚒️ Для перековки нужно: 1🧶 Шерсти, 5🪨 Камня и 2🔮 Осколка!');
            return false;
          }
          res.wool -= 1;
          res.stone -= 5;
          this.unloadCargo();
          this.state.shards -= 2;

          const count = Math.max(1, relic.affixes.length);
          const pool = [...Data.RELIC_AFFIX_POOL];
          const nextAffixes = [];
          while (nextAffixes.length < count && pool.length > 0) {
            const idx = rng.int(0, pool.length - 1);
            nextAffixes.push(pool.splice(idx, 1)[0]);
          }
          relic.affixes = nextAffixes;
          this.audio?.playSfx('upgrade');
          this.notify(`🔥 Характеристики «${relic.name}» перекованы!`);
          return true;
        }

        dismantleRelic(uid) {
          const idx = this.state.relicInventory.findIndex(r => r.uid === uid);
          if (idx < 0) return false;
          const rel = this.state.relicInventory[idx];
          if (this.state.equippedRelics[rel.slot] === uid) {
            this.state.equippedRelics[rel.slot] = null;
          }
          this.state.relicInventory.splice(idx, 1);
          this.state.shards += 2;
          this.audio?.playSfx('build');
          this.notify(`♻️ Реликвия «${rel.name}» распылена на +2🔮 Осколка.`);
          return true;
        }

        cookMeal(mealId) {
          const meal = Data.MEAL_RECIPES.find(m => m.id === mealId);
          if (!meal) return false;
          const res = this.state.settlement.resources;
          for (const [k, qty] of Object.entries(meal.req)) {
            if ((res[k] || 0) < qty) {
              const names = { pumpkin: 'Кровавой тыквы', mint: 'Лунной мяты', eggs: 'Яиц', milk: 'Молока' };
              this.notify(`🍲 Не хватает ингредиентов: нужно ${qty} ${names[k] || k}!`);
              return false;
            }
          }
          for (const [k, qty] of Object.entries(meal.req)) {
            res[k] -= qty;
          }
          this.state.meals[mealId] = (this.state.meals[mealId] || 0) + 1;
          if (!this.state.activeMeal) {
            this.state.activeMeal = mealId;
          }
          this.audio?.playSfx('harvest');
          this.notify(`${meal.icon} Приготовлено: «${meal.name}»!`);
          return true;
        }

        brewPotion(potionId) {
          const rec = Data.POTION_RECIPES.find(p => p.id === potionId);
          if (!rec) return false;
          const res = this.state.settlement.resources;
          if (this.state.gold < rec.brewGold) {
            this.notify(`🪙 Нужно ${rec.brewGold} золота для варки!`);
            return false;
          }
          if ((res.food || 0) < (rec.reqFood || 0)) {
            this.notify(`🥕 Нужно ${rec.reqFood} еды с фермы!`);
            return false;
          }
          if (rec.reqHerbs && (res.herbs || 0) < rec.reqHerbs) {
            this.notify(`🌿 Нужна Сон-трава с грядок (${rec.reqHerbs} шт.)!`);
            return false;
          }
          if (rec.reqLotus && (res.lotus || 0) < rec.reqLotus) {
            this.notify(`🪷 Нужен Лунный лотос с грядок (${rec.reqLotus} шт.)!`);
            return false;
          }
          this.state.gold -= rec.brewGold;
          res.food -= rec.reqFood || 0;
          if (rec.reqHerbs) res.herbs -= rec.reqHerbs;
          if (rec.reqLotus) res.lotus -= rec.reqLotus;
          this.state.potions[potionId] = (this.state.potions[potionId] || 0) + 1;
          this.audio?.playSfx('upgrade');
          this.notify(`${rec.icon} Сварено: ${rec.name}!`);
          return true;
        }

        startExpedition(biomeId, durationSec = 60) {
          const exp = this.state.settlement.expedition;
          if (exp.active) return false;
          exp.active = true;
          exp.biomeId = Math.max(1, Math.min(this.state.unlockedBiome, biomeId || 1));
          exp.durationSec = durationSec;
          exp.endsAt = Date.now() + durationSec * 1000;
          this.audio?.playSfx('orbit_shift');
          this.notify(`👺 Прислужник Хаоса отправился в вылазку (${durationSec} сек.)!`);
          return true;
        }

        // Whole units of expedition cargo enter the barn as soon as space opens up.
        unloadCargo() {
          const {resources,cargo}=this.state.settlement;
          const cap=this.getStorageCap();
          for(const k of ['wood','stone']){
            const qty=Math.min(cargo[k],Math.max(0,Math.floor(cap-resources[k])));
            resources[k]+=qty;
            cargo[k]-=qty;
          }
        }

        claimExpedition(rng) {
          const exp = this.state.settlement.expedition;
          if (!exp.active || Date.now() < exp.endsAt) return false;
          const mult = exp.durationSec >= 300 ? 3.5 : (exp.durationSec >= 180 ? 2.2 : 1.0);
          const bMult = 1 + (exp.biomeId - 1) * 0.25;
          const {cargo}=this.state.settlement;
          const woodGain = Math.round(rng.range(6, 12) * mult * bMult);
          const stoneGain = Math.round(rng.range(5, 10) * mult * bMult);
          const goldGain = Math.round(rng.range(8, 16) * mult * bMult);
          const shardGain = exp.durationSec >= 180 ? Math.max(1, Math.round(1 * bMult)) : (rng.chance(0.45) ? 1 : 0);

          cargo.wood+=woodGain;
          cargo.stone+=stoneGain;
          this.unloadCargo();
          this.state.gold += goldGain;
          this.state.shards += shardGain;

          if (rng.chance(0.5)) {
            this.state.settlement.seeds.herb = (this.state.settlement.seeds.herb || 0) + 1;
          }
          if (exp.durationSec >= 180 && rng.chance(0.45)) {
            this.state.settlement.seeds.mana_flower = (this.state.settlement.seeds.mana_flower || 0) + 1;
          }

          exp.active = false;
          exp.endsAt = 0;
          this.audio?.playSfx('coin');
          const reserve=cargo.wood||cargo.stone?` В резерве ${cargo.wood}🪵 и ${cargo.stone}🪨.`:'';
          this.notify(`👺 Хаос вернулся: +${goldGain}🪙, +${woodGain}🪵, +${stoneGain}🪨${shardGain > 0 ? `, +${shardGain}🔮` : ''}!${reserve}`);
          return true;
        }

        exchangeFragments(poolType, itemId) {
          const cost = 3;
          if ((this.state.researchFragments || 0) < cost) {
            this.notify(`📜 Нужно ${cost} Фрагментов исследований!`);
            return false;
          }
          const ownedList = poolType === 'scroll' ? this.state.unlockedScrolls : this.state.unlockedTarpItems;
          if (ownedList.includes(itemId)) {
            this.notify('✅ Этот артефакт уже изучен!');
            return false;
          }
          this.state.researchFragments -= cost;
          ownedList.push(itemId);
          this.audio?.playSfx('lottery_reveal');
          this.notify('✨ Артефакт восстановлен из Фрагментов исследований!');
          return true;
        }

        buyAnimal(typeId) {
          const aniDef = Data.ANIMALS.find(a => a.id === typeId);
          if (!aniDef) return false;
          const s = this.state.settlement;
          if (s.animals.length >= this.getMaxAnimals()) {
            this.notify('🐑 Загон полон! Улучшите Загон прислужников.');
            return false;
          }
          if (this.state.gold < aniDef.buyCost) {
            this.notify('🪙 Недостаточно золота!');
            return false;
          }
          this.state.gold -= aniDef.buyCost;
          s.animals.push({ uid: 'ani_' + Date.now() + '_' + Math.random(), typeId, lastCollectedAt: Date.now() });
          this.audio?.playSfx('coin');
          this.notify(`${aniDef.icon} Куплено: ${aniDef.name}!`);
          return true;
        }

        collectAnimal(uid) {
          const s = this.state.settlement;
          const ani = s.animals.find(a => a.uid === uid);
          if (!ani) return false;
          const def = Data.ANIMALS.find(a => a.id === ani.typeId);
          if (!def) return false;
          const elapsed = (Date.now() - ani.lastCollectedAt) / 1000;
          if (elapsed < def.cycleSec) {
            this.notify('⏳ Продукция ещё готовится.');
            return false;
          }
          if ((s.resources.feed || 0) < 1) {
            this.notify('🌾 Нужен 1 корм (вырастите пшеницу)!');
            return false;
          }
          if((s.resources[def.product]||0)>=this.getStorageCap()){
            this.notify('Амбар заполнен. Корм не потрачен.');
            return false;
          }
          s.resources.feed -= 1;
          ani.lastCollectedAt = Date.now();
          const cap = this.getStorageCap();
          s.resources[def.product] = Math.min(cap, (s.resources[def.product] || 0) + 1);
          this.audio?.playSfx('harvest');
          this.notify(`${def.icon} Собрано: +1 ${def.productName}!`);
          return true;
        }

        upgradeBuilding(bId) {
          const def = Data.BUILDINGS.find(b => b.id === bId);
          if (!def) return false;
          const s = this.state.settlement;
          const cur = s.buildings[bId] || 0;
          if (cur >= def.maxLvl) return false;
          const goldCost = Formulas.calcBuildingUpgradeCost(def.basePrice, cur);
          const woodCost = cur * 8;
          const stoneCost = cur * 6;
          if (this.state.gold < goldCost || s.resources.wood < woodCost || s.resources.stone < stoneCost) {
            this.notify('🧱 Недостаточно золота, древесины или камня!');
            return false;
          }
          this.state.gold -= goldCost;
          s.resources.wood -= woodCost;
          s.resources.stone -= stoneCost;
          s.buildings[bId] = cur + 1;
          this.unloadCargo();
          this.audio?.playSfx('build');
          this.notify(`🏗️ ${def.name} улучшена до ур. ${cur + 1}!`);
          return true;
        }

        sellResource(resKey, qty = 1) {
          const s = this.state.settlement;
          const avail = Math.floor(s.resources[resKey] || 0);
          if (avail < qty) return false;
          const prices = { food: 1, wood: 1, stone: 1, eggs: 2, milk: 2, wool: 3, herbs: 2, lotus: 5, pumpkin: 2, mint: 2 };
          const unitPrice = prices[resKey] || 1;
          const total = unitPrice * qty;
          const remQuota = this.getRemainingQuota();
          if (total > remQuota) {
            this.notify(`⚖️ Превышена часовая квота торговли (осталось ${remQuota} золота).`);
            return false;
          }
          s.resources[resKey] -= qty;
          this.unloadCargo();
          s.quota.earnedGold = (s.quota.earnedGold || 0) + total;
          this.state.gold += total;
          this.audio?.playSfx('coin');
          this.notify(`🪙 Продано за +${total} золота!`);
          return true;
        }

        playCaravanLottery(choiceType, rng, isFreeReward = false) {
          const car = this.state.settlement.caravan;
          if (!isFreeReward) {
            if (!car.active) return null;
            if (car.lotteryBought >= 2) {
              this.notify('🐪 Лимит лотереи (2 попытки за визит) исчерпан.');
              return null;
            }
            const price = car.lotteryBought === 0 ? 35 : 55;
            if (this.state.gold < price) {
              this.notify(`🪙 Нужно ${price} золота!`);
              return null;
            }
            this.state.gold -= price;
            car.lotteryBought++;
          }
          car.pityCounter = (car.pityCounter || 0) + 1;

          const pool = choiceType === 'scroll' ? Data.LOTTERY_SCROLLS : Data.LOTTERY_TARP_ITEMS;
          const ownedList = choiceType === 'scroll' ? this.state.unlockedScrolls : this.state.unlockedTarpItems;

          let picked = null;
          if (car.pityCounter >= 9) {
            const highPool = pool.filter(it => ['epic', 'legendary', 'mythic'].includes(it.rarity));
            picked = rng.pick(highPool.length ? highPool : pool);
            car.pityCounter = 0;
          } else {
            picked = rng.weightedPick(pool, (it) => Data.RARITY_CONFIG[it.rarity]?.weight || 10);
            if (['epic', 'legendary', 'mythic'].includes(picked.rarity)) car.pityCounter = 0;
          }

          let isDuplicate = false;
          if (ownedList.includes(picked.id)) {
            isDuplicate = true;
            this.state.researchFragments = (this.state.researchFragments || 0) + 1;
          } else {
            ownedList.push(picked.id);
          }

          this.audio?.playSfx('lottery_reveal');
          return { item: picked, isDuplicate, choiceType };
        }
      }

      return { SettlementSystem };
    })();

