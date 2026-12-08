/* Intern职达 V1.2：方向、活动、技能和演示岗位数据。岗位均为虚构样本。 */
window.InternData = (() => {
 const careers = [
  ['primary_buy','一级买方','在私募股权、风险投资等机构寻找项目，判断行业空间、商业模式与投资价值。','chart',['deal_sourcing','industry_research','financial_analysis','due_diligence','valuation','founder_communication'],['PE','VC','股权投资','风险投资','投资经理','项目投资']],
  ['primary_sell','一级卖方','为企业融资、并购和资本运作提供服务，参与材料准备、估值分析与交易执行。','briefcase',['financial_analysis','valuation','due_diligence','project_execution','client_communication','research_writing'],['投行','投资银行','融资','并购','IPO','资本市场']],
  ['secondary_buy','二级买方','在公募、私募、资管等机构研究证券与资产，形成投资判断并管理组合。','chart',['investment_research','industry_research','financial_analysis','data_analysis','valuation','portfolio_analysis'],['公募','私募证券','基金','资管','投资研究','组合管理']],
  ['secondary_sell','二级卖方','在券商研究、销售交易等岗位提供研究、产品和市场服务。','document',['industry_research','investment_research','research_writing','data_analysis','client_communication','market_tracking'],['券商研究','研究所','销售交易','机构销售','金融市场']],
  ['internet','互联网','围绕产品、用户和业务增长开展产品、数据、运营等工作。','sparkles',['product_research','user_research','product_design','data_analysis','growth_operations','content_planning'],['产品经理','产品运营','数据分析','用户研究','互联网']],
  ['consulting','咨询','理解客户问题，通过行业研究、数据分析和结构化表达提出解决方案。','briefcase',['industry_research','data_analysis','problem_solving','research_writing','client_communication','presentation'],['管理咨询','战略咨询','商业分析','咨询顾问']],
  ['audit_tax','审计与税务','核查财务信息、理解会计处理与税务规则，支持审计和税务项目。','document',['accounting','audit_testing','tax_research','financial_analysis','data_analysis','process_improvement'],['审计','税务','会计师事务所','财务尽调']],
  ['marketing','市场营销','研究市场和消费者，制定品牌传播、营销活动与增长方案。','sparkles',['market_research','consumer_insight','content_planning','campaign_planning','data_analysis','brand_communication'],['品牌','市场营销','市场研究','广告','传播']],
  ['operations','运营','通过流程管理、活动执行、内容和数据复盘推动业务稳定运行与增长。','compass',['growth_operations','process_improvement','content_planning','campaign_planning','data_analysis','project_execution'],['运营','用户运营','内容运营','活动运营','商业运营']],
  ['hr','人力资源','围绕招聘、人才发展和组织管理开展沟通、数据和流程支持。','user',['recruitment','interview_communication','hr_data','employee_communication','process_improvement','project_execution'],['人力资源','招聘','HRBP','人才发展']],
  ['other','其他','保留探索空间。可以先从具体工作任务和个人经历出发，逐步发现适合自己的方向。','compass',['data_analysis','research_writing','client_communication','project_execution'],['其他','待探索']]
 ].map(([id,name,description,icon,activities,keywords])=>({id,name,description,icon,activities,keywords}));
 const activities = [
  ['data_analysis','数据分析与解释','整理业务数据，观察指标变化并解释原因。'],
  ['financial_analysis','财务分析','阅读财务报表，分析收入、成本、现金流和经营表现。'],
  ['industry_research','市场或行业研究','搜集资料，对比企业、行业结构和市场空间。'],
  ['investment_research','投资研究','跟踪公司与资产，形成投资逻辑和研究观点。'],
  ['due_diligence','尽职调查','核查企业经营、财务、法律或业务资料。'],
  ['valuation','估值与建模','搭建估值模型，分析关键假设和投资回报。'],
  ['deal_sourcing','项目挖掘与筛选','寻找潜在项目，整理项目线索并进行初步判断。'],
  ['project_execution','项目执行与管理','跟进项目进度、整理材料并推动任务落地。'],
  ['research_writing','资料检索与研究写作','检索信息、梳理证据并形成报告或研究材料。'],
  ['presentation','PPT与汇报表达','制作汇报材料，提炼观点并进行展示。'],
  ['client_communication','客户沟通与拓展','理解客户需求，跟进沟通和业务线索。'],
  ['product_research','产品分析','分析产品定位、功能、竞品和业务指标。'],
  ['user_research','用户研究与访谈','设计访谈或问卷，分析用户需求和行为。'],
  ['product_design','产品设计与原型','梳理需求、设计流程并制作产品原型。'],
  ['growth_operations','用户与业务增长','分析增长路径，设计运营策略并跟踪效果。'],
  ['content_planning','内容策划与表达','撰写内容、运营账号或策划传播主题。'],
  ['campaign_planning','营销与活动策划','策划营销活动，协调执行并复盘结果。'],
  ['market_research','市场与消费者调研','研究市场规模、消费者偏好和竞争格局。'],
  ['consumer_insight','消费者洞察','从用户反馈和数据中提炼消费需求。'],
  ['brand_communication','品牌传播','参与品牌定位、传播策略和媒介沟通。'],
  ['accounting','会计核算与报表','理解会计科目、凭证、报表和财务处理。'],
  ['audit_testing','审计核查','执行抽凭、函证、底稿整理和异常核对。'],
  ['tax_research','税务研究','检索税收政策，整理税务资料和分析口径。'],
  ['recruitment','招聘与人才寻访','发布职位、筛选简历、安排面试和候选人沟通。'],
  ['interview_communication','访谈与沟通','开展访谈、需求沟通和信息记录。'],
  ['hr_data','人力数据分析','整理招聘、培训和人员相关数据。'],
  ['employee_communication','员工沟通与组织活动','支持员工活动、培训和组织沟通。'],
  ['process_improvement','流程执行与改善','跟进业务流程，发现并改善重复步骤。'],
  ['problem_solving','问题拆解与解决','拆解复杂问题，建立分析框架并提出方案。'],
  ['market_tracking','市场跟踪','跟踪市场动态、政策和资产价格变化。'],
  ['portfolio_analysis','组合分析','分析资产配置、风险暴露和组合表现。'],
  ['coordination','活动组织与协作','安排流程，协调不同成员推进事项。']
 ].map(([id,name,description])=>({id,name,description}));
 const skills = [
  ['excel','Excel / 数据报表'],['ppt','PPT / 汇报材料'],['sql','SQL'],['python','Python'],['wind','Wind / Choice / 金融终端'],['financial_model','财务建模'],['valuation_model','估值模型（DCF / 可比公司等）'],['accounting','会计与财务报表'],['audit','审计底稿与核查'],['tax','税务基础与政策检索'],['due_diligence','尽调资料整理'],['industry_research','行业研究与公司分析'],['investment_memo','投资备忘录 / 研究报告'],['data_visualization','数据可视化'],['statistics','统计分析'],['research','资料检索与研究写作'],['english','英文阅读或沟通'],['communication','访谈 / 客户沟通'],['presentation','汇报与演讲'],['project_management','项目管理与进度跟进'],['product_analysis','产品分析'],['user_research','用户研究 / 问卷访谈'],['prototype','产品原型 / 流程图'],['content','文案与内容编辑'],['marketing','营销策划'],['social_media','社交媒体运营'],['recruitment','招聘流程与简历筛选'],['hr_analysis','人力数据分析'],['coordination','活动协调'],['problem_solving','结构化分析与问题解决']
 ];
 const goals=[['explore_field','探索一个职业方向'],['apply_knowledge','将课堂知识用于真实任务'],['develop_skill','提升一项具体能力'],['own_project','参与有本人贡献的项目'],['prepare_next_role','积累下一步岗位相关经历']];
 const preferences=[['relevant_tasks','工作内容与方向相关'],['learning_tasks','有具体任务可以练习'],['mentoring_feedback','有人带教并能获得反馈'],['income','收入符合需要'],['platform','公司或业务平台'],['schedule','工作与学习安排相适应'],['autonomy','合作方式与自主空间']];
 const needs=[['map_experience_to_jobs','了解自己的经历适合哪些岗位'],['understand_job_tasks','看懂岗位日常做什么'],['compare_opportunities','比较几个机会'],['prepare_skills','了解还需要准备什么'],['view_peer_experiences','了解学长姐的具体经历'],['browse','想先自己浏览']];
 const jobs=[
  ['job-pb-01','投资分析实习生','虚构演示企业·启明创投','一级买方','primary_buy','上海·徐汇',3,3,180,['excel','research','financial_model'],['deal_sourcing','industry_research','financial_analysis','due_diligence'],'协助筛选项目、整理行业资料和企业经营数据。',['整理项目资料与行业信息','协助核对财务数据和商业模式','参与项目讨论并记录待核实事项']],
  ['job-ps-01','投行项目实习生','虚构演示企业·远川证券','一级卖方','primary_sell','上海·浦东',4,3,160,['ppt','excel','financial_model'],['financial_analysis','valuation','due_diligence','project_execution'],'协助项目材料制作、财务数据整理和尽调工作。',['整理项目底稿与基础材料','协助财务分析和估值资料收集','跟进项目组工作安排']],
  ['demo-finance-05','基金研究实习生','虚构演示企业·澄明基金','二级买方','secondary_buy','上海·陆家嘴',5,6,200,['wind','excel','industry_research'],['investment_research','industry_research','financial_analysis','portfolio_analysis'],'跟踪上市公司和行业数据，协助形成投资研究观点。',['跟踪公司公告与行业数据','维护研究数据库','协助撰写投资研究材料']],
  ['job-ss-01','券商行业研究实习生','虚构演示企业·海岳证券','二级卖方','secondary_sell','上海·浦东',3,3,150,['wind','excel','research'],['industry_research','investment_research','research_writing','market_tracking'],'跟踪行业与上市公司动态，整理财务数据并协助撰写报告。',['收集行业和公司公开资料','整理财务数据与跟踪表','参与研究报告制作']],
  ['job-it-01','产品分析实习生','虚构演示企业·星河科技','互联网','internet','上海·杨浦',4,3,180,['sql','excel','product_analysis'],['product_research','user_research','data_analysis','product_design'],'参与产品数据分析、竞品研究和用户反馈整理。',['整理产品核心指标','开展竞品功能对比','归纳用户反馈并提出待验证问题']],
  ['job-co-01','商业分析实习生','虚构演示企业·知行咨询','咨询','consulting','上海·静安',4,3,200,['ppt','excel','sql','research'],['problem_solving','industry_research','data_analysis','presentation'],'支持客户项目研究、数据分析和汇报材料制作。',['搜集行业与企业资料','整理分析数据和访谈记录','协助制作项目汇报材料']],
  ['job-au-01','审计实习生','虚构演示企业·立信示例所','审计与税务','audit_tax','上海·黄浦',4,2,130,['excel','accounting','audit'],['accounting','audit_testing','data_analysis','process_improvement'],'协助审计底稿整理、凭证抽查和财务数据核对。',['整理审计资料和底稿','核对凭证及基础数据','记录异常并提交复核']],
  ['job-ma-01','市场研究实习生','虚构演示企业·青禾消费','市场营销','marketing','上海·徐汇',3,3,150,['ppt','marketing','research'],['market_research','consumer_insight','campaign_planning','brand_communication'],'参与消费者调研、竞品分析和营销活动复盘。',['整理市场和竞品信息','协助分析消费者反馈','参与营销活动复盘']],
  ['job-op-01','用户运营实习生','虚构演示企业·云帆网络','运营','operations','上海·长宁',4,3,140,['excel','content','social_media'],['growth_operations','content_planning','campaign_planning','data_analysis'],'协助用户活动、内容运营和业务数据复盘。',['维护内容排期与活动进度','整理用户反馈','跟踪活动数据并形成复盘']],
  ['job-hr-01','招聘运营实习生','虚构演示企业·和光科技','人力资源','hr','上海·虹口',3,3,130,['excel','recruitment','communication'],['recruitment','interview_communication','hr_data','employee_communication'],'协助招聘流程、候选人沟通和招聘数据维护。',['筛选和整理简历信息','协调面试安排','维护招聘进度表']],
  ['job-ot-01','项目助理实习生','虚构演示企业·远望研究','其他','other','上海·杨浦',3,3,120,['ppt','excel','project_management'],['project_execution','coordination','research_writing'],'支持项目资料整理、进度跟进和会议协作。',['整理项目资料','跟进任务进度','汇总会议结论和行动项']]
 ].map(([id,title,company,category,career,district,days,months,pay,skills,activities,description,tasks])=>({id,title,company,mark:title.slice(0,1),category,career,district,days,months,pay,pay_unit:'元/天',skills,activities,description,tasks,unknown:['岗位实际工作安排需与招聘方核实','带教和实习生独立负责范围需进一步确认'],mentoring:null,date:'2026-12-06',is_demo:true,source:'项目虚构演示岗位'}));
 return {careers,activities,skills,goals,preferences,needs,jobs};
})();