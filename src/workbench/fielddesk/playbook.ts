export const methodSources = {
  prospect: {name:"HubSpot · 获得联系许可", url:"https://blog.hubspot.com/sales/prospecting-process"},
  interview: {name:"Y Combinator · 用户访谈", url:"https://www.ycombinator.com/blog/startup-school-week-1-recap-kevin-hale-and-eric-migicovsky/"},
  evidence: {name:"Strategyzer · 区分事实与意向", url:"https://www.strategyzer.com/library/the-one-biggest-error-in-customer-interviews-mistaking-opinions-for-facts"},
  observe: {name:"GOV.UK · 现场观察", url:"https://www.gov.uk/service-manual/user-research/contextual-research-and-observation"},
  notes: {name:"GOV.UK · 访谈记录", url:"https://www.gov.uk/service-manual/user-research/taking-notes-and-recording-user-research-sessions"},
  objection: {name:"Salesforce · 澄清客户异议", url:"https://trailhead.salesforce.com/content/learn/modules/objection-handling-strategies/learn-how-to-discover-objections"},
  salescall: {name:"Salesforce · 销售会谈", url:"https://trailhead.salesforce.com/content/learn/modules/maximize-the-impact-of-sales-calls/make-successful-sales-calls"},
  pilot: {name:"GitLab · 试点验收", url:"https://handbook.gitlab.com/handbook/solutions-architects/playbooks/pov/"}
};
export type Move = { id:string; title:string; action:string; say:string; bring:string };
export type Stage = {
  id:string; name:string; heading:string; image:string; alt:string;
  sources:(keyof typeof methodSources)[]; moves:Move[];
};
export const stages:Stage[] = [
  {id:"arrival",name:"访前与开场",heading:"先找到管这件事的人",image:"arrival",alt:"工程师在厂区接待处向工作人员说明来意",sources:["prospect","salescall","objection"],moves:[
    {id:"hypothesis",title:"出发前写一个待验证的问题",action:"从企业官网或已有档案抄下一条业务事实，把自己的推测单独写一行。",say:"我看到贵司有多批次出货。想请教一下，交货单和回款通常由哪个岗位核对？",bring:"一条注明出处的事实，以及一个可以被否定的假设。"},
    {id:"permission",title:"让前台能替你准确转述",action:"报姓名、来意和希望联系的岗位。对方说需要预约时，问清公开预约渠道后离开。",say:"您好，我叫___，做企业流程改造。这次想了解采购对账。请问该找哪个岗位？如果需要预约，我按流程来。",bring:"正确的岗位、获准的联系渠道，或者明确的结束。"},
    {id:"timebox",title:"把第一次谈话缩到一个问题",action:"先征得几分钟时间，给对方一个容易接受或拒绝的请求。",say:"现在方便给我三分钟吗？我只想问最近一次卡住的单子。如果您在忙，我可以按您方便的时间再约。",bring:"对方同意的谈话时长与范围。"},
    {id:"objection",title:"听懂“先发资料”",action:"问清对方关心的主题和是否愿意再联系。对方明确拒绝，就结束这次沟通。",say:"可以。我发一页哪方面最有用，是报价核对还是交期？您希望收到后再约，还是看到合适时再联系？",bring:"一个具体主题、允许的发送方式和双方同意的下一步。"}
  ]},
  {id:"onsite",name:"现场访谈",heading:"沿一笔真实业务走一遍",image:"workorder",alt:"工程师和现场经办人一起查看一张示例工单",sources:["interview","evidence","observe","notes"],moves:[
    {id:"recent",title:"请经办人重演最近一次",action:"请对方选一笔已经结束的业务，按发生顺序讲。遇到“通常”就问回这一次。",say:"上一次遇到这个问题是哪天？从收到材料开始，您先打开了什么，接下来交给了谁？",bring:"实际经办岗位、输入、输出和至少一个交接点。"},
    {id:"baseline",title:"把人手耗时与等待分开",action:"用一条记录建基线。对方给估计值就注明估计，后续再拿多条记录核实。",say:"这一单您实际操作多久？提交后到下一人接手又等了多久？时间能从哪两处核对？",bring:"计时起止点、数据出处、已知或待测的基线。"},
    {id:"exception",title:"追一笔被退回的单",action:"顺着一笔退回记录找出触发条件、决定人、修改动作和重新提交方式。",say:"最近哪一笔没有按正常流程走？谁最先发现，最后由谁决定改还是放行？",bring:"至少一条异常样例和负责人工复核的岗位。"},
    {id:"sample",title:"用脱敏样本约定边界",action:"请对方先决定哪些字段可以展示、哪些不能带离。允许时只保留足以重演问题的样例。",say:"能用一张空白单，或把姓名、价格等字段替换成示例值，再给我走一次吗？不方便带走，我可以只记步骤。",bring:"经同意的脱敏样本或流程笔记，以及允许的用途。"}
  ]},
  {id:"pilot",name:"试点与跟进",heading:"离场前约定怎么验收",image:"pilot",alt:"工程师和企业负责人在桌边讨论试点范围与验收",sources:["pilot","salescall","evidence"],moves:[
    {id:"owner",title:"找到使用人和拍板人",action:"分别确认谁每天操作、谁确认结果正确、谁能批准小范围试点。",say:"如果我们用这批样本试一次，谁负责操作？结果交给谁看才能决定要不要继续？",bring:"试点负责人和验收人的岗位。"},
    {id:"accept",title:"把试点写成一道可判定的题",action:"选一个输入、一类输出和一个可复查标准，同时约定失败时怎样回退人工。",say:"我们能否先用双方选定的一批历史单据回放？用您确认的答案对照，缺字段的统一转人工，目标值由您一起定。",bring:"样本范围、基线、成功标准、异常处理和验收日期。"},
    {id:"recap",title:"当场复述，让客户纠错",action:"把已确认的事实、仍待验证的假设、下一步三项分开说，停下来等对方修改。",say:"我记的是客服先录单，财务只核异常。这个顺序对吗？如果只试一件事，您希望先试哪一步？",bring:"双方确认的试点范围和暂缓事项。"},
    {id:"follow",title:"把“再联系”定成一个动作",action:"经对方同意发送短纪要，分别写清谁在何时提供样本、谁回传结果、哪天一起复核。",say:"我周四前给您一页回放结果，您先确认这三笔脱敏样本。周五上午方便一起核对十五分钟吗？",bring:"对方同意的负责人、下一步、日期及联系方式。"}
  ]}
];

export const scenarios = [
  {id:"factory",name:"制造工厂",ask:"上次换版图纸从工程部到工位，谁确认旧版撤下？",sample:"一张脱敏变更单及对应的工位确认记录",metric:"从版本批准到工位确认的用时"},
  {id:"trade",name:"外贸公司",ask:"最近一封询盘里，业务员手工核对了哪些型号、数量和报价单位？",sample:"一封替换买家信息的询盘、一份样例价表与一份人工报价",metric:"从收到询盘到人工核准首份报价的用时"},
  {id:"services",name:"项目型服务公司",ask:"最近交付的一份报告，从初稿到客户收件经过了哪几道复核？",sample:"同一段落的脱敏初稿、退修意见和定稿",metric:"从初稿提交到签字所需的复核轮数"}
] as const;
