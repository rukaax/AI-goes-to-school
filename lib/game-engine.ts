export function scoreChoice(eventId: number, choice: string) {
  const mapping: Record<number, Record<string, number>> = {
    1: { "A. 向老师请假回上厕所": 5, "B. 忍一忍！": -10 },
    2: { "A. 今天天气好，不跑了吧！": -10, "B. 算了，还是去跑吧！": -10 },
    3: { "A. 睡吧，早自习！": -5, "B. 站起来背吧！": 5 },
    4: { "A. 意思意思得了，反正也不检查": 5, "B. 好好做值日吧！": 10 },
    5: { "A. 当作无事发生": 20, "B. 约上朋友去围观，闹事越闹越大": 10, "C. 看热闹…": 20 },
    6: { "A. 打老师一顿": -20, "B. 毕业打死你个老不死的东西！": 10, "C. “我该被打”": -10 },
    7: { "A. 不吃了！": -10, "B. 算了，吃完吧": 5, "C. 慢慢吃吧": 5 },
    8: { "A. 作业要紧，装作在睡觉，实际写作业": -5, "B. 相比于被宿管抓住，还是被各科1老师骂好": -10, "C. 老登吃俺一棒！": -20 },
    9: { "A. 老子和你拼了！（拿起迷你床栏杆打宿管）": -20, "B. 算了算了……（HP-10，精力-3）": -10 },
    10: { "A. 老子就不写！（去班主任的暴打一顿）": -20, "B. 好吧，妥协（获得新闻报道机会！）": 5 },
    11: { "A. 继续反抗": -15, "B. 顺从写检讨": 5 },
    12: { "A. 也和他一起跳吧！": -50, "B. 算了算了…": 5 },
    13: { "A. 趁机打了校长一顿。": -10, "B. 我不知道我没看见。": 0 },
    14: { "A. 好好睡一觉，困死我了。": 5, "B. 终于回家了，我要通宵！": -10, "C. 走，看电影去！": 5 }
  };
  return mapping[eventId]?.[choice] ?? 0;
}

export function aiEvaluate(messages: any[]) {
  let choice = "study";
  for (const msg of messages) {
    const content = String(msg.content || "").toLowerCase();
    if (content.includes("肚子") || content.includes("压力") || content.includes("疲惫")) {
      choice = "rest";
      break;
    }
    if (content.includes("考试") || content.includes("学习") || content.includes("复习")) {
      choice = "study";
      break;
    }
  }
  const score = choice === "study" ? 88 : choice === "rest" ? 70 : 80;
  return {
    choice,
    score,
    feedback: choice === "study" ? "你选择努力复习，获得高评分。" : "你选择休息，稳定了情绪。"
  };
}
