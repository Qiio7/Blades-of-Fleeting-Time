/**
 * 《刀剑遣流年》stat_data ZOD Schema（十三境经脉树·玄门终版）
 * 严格对应 docs/specs/变量系统.md（全员统一 100/100 气血真气标尺，无 RPG 四维数字）。
 */

const getZod = () => {
  if (typeof globalThis !== 'undefined' && globalThis.z) return globalThis.z;
  // eslint-disable-next-line global-require
  return require('zod').z;
};

function createStatDataSchema(z = getZod()) {
  const 十二时辰 = z.enum(['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']);
  const 十二州 = z.enum([
    '汴京', '杭州', '江南', '东越', '九华', '襄州',
    '荆州', '巴蜀', '云滇', '秦川', '徐海', '燕云'
  ]);
  const 武学传承枚举 = z.enum(['馆传', '山传', '脉传', '朝传', '蕴意', '心传']);
  const 熟练度枚举 = z.enum(['拙', '灵', '意', '心', '道']);
  const 器物品阶枚举 = z.enum(['寻常', '精良', '名器', '神兵']);
  const 物品品阶枚举 = z.enum(['寻常', '精良', '珍品', '奇珍', '神兵']);
  const 境内阶段枚举 = z.enum(['无', '初入', '稳固', '圆满']);
  const 生死枚举 = z.enum(['存活', '重伤垂危', '已死']);

  const 伤势项 = z.object({
    名称: z.string().min(1),
    类别: z.enum(['外伤', '内伤', '经脉', '毒蛊']),
    严重度: z.enum(['轻伤', '中伤', '重伤', '暗疾']),
    检定减益: z.number().int().min(0).default(1),
    已处理: z.boolean().default(false),
  });

  const 兵器对象 = z.object({
    ID: z.string().min(1),
    名称: z.string().min(1),
    品阶: 器物品阶枚举,
    类别: z.enum(['刀', '剑', '枪棍', '短刃', '暗器', '奇门', '拳套']),
    伤害修正: z.number().int().default(0),
    耐久: z.number().int().min(0).max(100).default(100),
  });

  const 护具对象 = z.object({
    ID: z.string().min(1),
    名称: z.string().min(1),
    品阶: 器物品阶枚举.default('寻常'),
    护体修正: z.number().int().default(0),
    特征: z.string().default(''),
  });

  const 行囊物品 = z.object({
    名称: z.string().min(1),
    类别: z.enum(['兵器', '护具', '丹药', '秘籍', '信物', '杂物']),
    品阶: 物品品阶枚举.default('寻常'),
    数量: z.number().int().min(1).default(1),
    效用: z.string().default(''),
  });

  const 运劲与玄经条目 = z.object({
    类别: z.enum(['运劲', '玄经']),
    熟练度: 熟练度枚举.default('拙'),
    特质: z.string().default('凝气行脉'),
  });

  const 招式条目 = z.object({
    流派: z.enum(['拳脚', '刀', '剑', '枪棍', '奇门']),
    传承: 武学传承枚举,
    熟练度: 熟练度枚举.default('拙'),
    耗气: z.number().int().min(0).default(0),
    路数: z.string().default('稳健'),
    配套同源: z.boolean().default(false),
  });

  const 身法条目 = z.object({
    传承: 武学传承枚举,
    熟练度: 熟练度枚举.default('拙'),
    耗气: z.number().int().min(0).default(0),
    专长: z.enum(['贴身', '脱身', '长途']).default('脱身'),
  });

  const 秘艺条目 = z.object({
    类别: z.enum(['点穴', '暗器', '毒蛊', '音律', '易容']),
    传承: 武学传承枚举,
    熟练度: 熟练度枚举.default('拙'),
    耗气: z.number().int().min(0).default(0),
    消耗物: z.string().default(''),
  });

  const 百点状态条 = z.object({
    当前: z.number().int().min(0).max(100).default(100),
    上限: z.number().int().min(1).max(100).default(100),
  });

  const 人物档案 = z.object({
    在场: z.boolean().default(true),
    性别: z.enum(['男', '女', '未知']).default('未知'),
    年龄: z.number().int().min(1).default(20),
    身份: z.string().default(''),
    势力: z.string().default(''),
    位置: z.string().default(''),
    生死: 生死枚举.default('存活'),
    境界: z.object({
      境: z.number().int().min(0).default(1),
      阶段: 境内阶段枚举.default('无'),
      武道真意: z.string().default(''),
    }),
    气血: 百点状态条,
    真气: 百点状态条,
    主修心法: z.object({
      名称: z.string().default(''),
      类别: z.enum(['无', '运劲', '玄经']).default('无'),
      熟练度: 熟练度枚举.default('拙'),
    }).default({ 名称: '', 类别: '无', 熟练度: '拙' }),
    常用招式: z.object({
      名称: z.string().default(''),
      流派: z.string().default('拳脚'),
      传承: 武学传承枚举.default('馆传'),
      熟练度: 熟练度枚举.default('拙'),
      耗气: z.number().int().min(0).default(0),
    }).default({ 名称: '', 流派: '拳脚', 传承: '馆传', 熟练度: '拙', 耗气: 0 }),
    手持兵刃: z.object({
      名称: z.string(),
      品阶: 器物品阶枚举,
      伤害修正: z.number().int().default(0),
    }).nullable().default(null),
    随身物: z.record(行囊物品).default({}),
    伤势: z.array(伤势项).default([]),
    客观关系: z.enum(['陌路', '同门', '师徒', '亲眷', '友邻', '主仆', '宿敌']).default('陌路'),
    好感: z.number().int().min(-200).max(200).default(0),
    情谊: z.enum(['无', '萌芽', '倾心', '定情', '结发', '裂']).default('无'),
    记忆锚点: z.array(z.string()).max(5).default([]),
  });

  return z.object({
    时序: z.object({
      年: z.number().int().min(1).default(1),
      月: z.number().int().min(1).max(12).default(1),
      日: z.number().int().min(1).max(30).default(1),
      时辰: 十二时辰.default('辰'),
      节气: z.string().default('立春'),
      出生月: z.number().int().min(1).max(12).default(1),
    }),

    所在: z.object({
      州: 十二州,
      具体地点: z.string().min(1),
      环境: z.string().default(''),
      归属势力: z.string().default(''),
    }),

    主角: z.object({
      姓名: z.string().min(1),
      性别: z.enum(['男', '女']),
      年龄: z.number().int().min(10).default(16),
      出身: z.string().default(''),
      先天特质: z.array(z.string()).max(2).default([]),
      势力: z.string().default('散修'),
      职阶: z.string().default(''),
      营生: z.record(z.enum(['初入行', '熟手', '名家'])).default({}),
      银两: z.number().int().min(0).default(0),
      难度: z.enum(['顺遂', '寻常', '艰难', '险恶']).default('寻常'),
      气血: 百点状态条,
      真气: 百点状态条,
      境界: z.object({
        境: z.number().int().min(0).default(1),
        阶段: 境内阶段枚举.default('无'),
        武道真意: z.string().default(''),
        主修心法: z.string().default(''),
        主修招式: z.string().default(''),
      }),
      破境: z.object({
        下一目标: z.string().default(''),
        目标条件: z.array(z.object({
          类型: z.enum(['火候', '试锋', '契机']),
          内容: z.string().min(1),
          状态: z.enum(['未完成', '已完成']).default('未完成'),
        })).max(3).default([]),
        已完成里程碑: z.array(z.object({
          目标: z.string().min(1),
          事件: z.string().min(1),
          时间: z.string().default(''),
          前境: z.string().min(1),
          后境: z.string().min(1),
        })).max(12).default([]),
      }),
      武学: z.object({
        心法: z.record(运劲与玄经条目).default({}),
        招式: z.record(招式条目).default({}),
        身法: z.record(身法条目).default({}),
        秘艺: z.record(秘艺条目).default({}),
      }),
      悟机: z.object({
        当前: z.number().int().min(0).default(0),
        保底计数: z.number().int().min(0).max(5).default(0),
      }).default({ 当前: 0, 保底计数: 0 }),
      待报突破: z.array(z.string()).default([]),
      手持兵刃: 兵器对象.nullable().default(null),
      护具衣物: 护具对象.nullable().default(null),
      经脉: z.object({
        状态: z.enum(['通畅', '虚浮岔脉', '受损', '寸断']).default('通畅'),
        受损处: z.array(z.string()).default([]),
      }),
      伤势: z.array(伤势项).default([]),
      生死: 生死枚举.default('存活'),
      名号与通缉: z.object({
        称号: z.string().default('无名之辈'),
        通缉: z.object({
          等级: z.enum(['无', '县缉', '州捕', '海捕']).default('无'),
          悬赏文钱: z.number().int().min(0).default(0),
          发文官府: z.string().default(''),
        }),
      }),
    }),

    行囊: z.record(行囊物品).default({}),

    交锋: z.object({
      是否交锋: z.boolean().default(false),
      回合: z.number().int().min(0).default(0),
      态势: z.enum(['贴身纠缠', '正常对招', '远程牵制']).default('正常对招'),
      参战方: z.array(z.object({
        姓名: z.string().min(1),
        阵营: z.enum(['我方', '敌方', '中立']),
      })).default([]),
      上次裁决摘要: z.string().default(''),
      上次检定: z.object({
        行动者: z.string(),
        目标: z.string(),
        境差: z.number().int(),
        触发境壁: z.enum(['无', '差二境压制', '差三境天堑', '破壁奇袭']),
        骰面: z.number().int().min(1).max(20),
        总修正: z.number().int(),
        总值: z.number().int(),
        难度或对抗值: z.number().int(),
        结果: z.enum(['失败', '脱身成功', '受创退却', '命中', '重创', '绝杀被封']),
        伤害: z.number().int().min(0),
        耗气: z.number().int().min(0),
      }).nullable().default(null),
    }),

    人物: z.record(人物档案).default({}),

    江湖: z.object({
      天下大势: z.enum(['承平暗涌', '北疆告急', '烽火南燃', '暂定乾坤']).default('承平暗涌'),
      日程: z.array(z.object({
        ID: z.string().min(1),
        名称: z.string().min(1),
        州: 十二州,
        地点: z.string().min(1),
        距今天数: z.number().int(),
        状态: z.enum(['未至', '进行中', '已过']),
      })).max(8).default([]),
      剧情线: z.object({
        当前: z.string().default(''),
        已触发: z.array(z.string()).default([]),
        已完成: z.array(z.string()).default([]),
        结局记录: z.record(z.string()).default({}),
        节点状态: z.record(z.object({
          当前幕: z.string().default(''),
          关键选择: z.array(z.string()).default([]),
        })).default({}),
      }),
    }),

    牵挂与恩怨: z.object({
      当前牵挂: z.array(z.string()).max(5).default([]),
      场景物什: z.record(行囊物品).default({}),
      恩怨: z.record(z.object({
        对象: z.string().min(1),
        缘由: z.string().min(1),
        方向: z.enum(['人欠我', '我欠人', '死仇']),
        轻重: z.enum(['一言', '一饭', '一命', '血仇']),
        状态: z.enum(['未了', '已了']).default('未了'),
      })).default({}),
    }),
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createStatDataSchema };
}
