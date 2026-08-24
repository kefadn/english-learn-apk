/* ============================================================
 * 数据层：音标 + 单词
 * 来源：参考文件《py核心单词精选练习》《每日计划》整理
 *  + 计算机网络 / 硬件扩展词（交换机 switch 等）
 * ============================================================ */

/* ---------- 音标数据 ---------- */
/* 每个音标无法直接 TTS，故用 exampleWord（示例词）朗读来"带出"音 */
const PHONETICS = [
  // 单元音 12
  { sym: 'iː', cat: 'mono', ex: 'read',  exPh: '/riːd/', tip: '舌前部抬高近硬腭，舌尖抵下齿，双唇向两侧展开。' },
  { sym: 'ɪ',  cat: 'mono', ex: 'if',    exPh: '/ɪf/',   tip: '舌前部稍低于 /iː/，舌尖轻触下齿，唇形稍放松。' },
  { sym: 'e',  cat: 'mono', ex: 'let',   exPh: '/let/',  tip: '舌前部抬至中高位置，舌尖抵下齿，双唇稍扁。' },
  { sym: 'æ',  cat: 'mono', ex: 'add',   exPh: '/æd/',   tip: '舌前部低平，舌尖紧贴下齿，口张大（约 1.5cm）。' },
  { sym: 'ɑː', cat: 'mono', ex: 'class', exPh: '/klɑːs/',tip: '舌身后缩，舌尖远离下齿，舌背低平，口全开。' },
  { sym: 'ɒ',  cat: 'mono', ex: 'log',   exPh: '/lɒɡ/',  tip: '舌身后缩，舌背微隆，双唇稍圆，下颌半开。' },
  { sym: 'ɔː', cat: 'mono', ex: 'call',  exPh: '/kɔːl/', tip: '舌身后缩，舌背明显隆起，双唇用力收圆。' },
  { sym: 'ʊ',  cat: 'mono', ex: 'put',   exPh: '/pʊt/',  tip: '舌身后缩，舌背隆起，双唇稍圆（不突出）。' },
  { sym: 'uː', cat: 'mono', ex: 'loop',  exPh: '/luːp/', tip: '舌身后缩至极限，舌背高隆，双唇紧圆前突。' },
  { sym: 'ʌ',  cat: 'mono', ex: 'run',   exPh: '/rʌn/',  tip: '舌中部微隆，舌尖轻触下齿，口半开，唇形自然。' },
  { sym: 'ɜː', cat: 'mono', ex: 'learn', exPh: '/lɜːn/', tip: '舌身平放，中部微隆，双唇自然扁平。' },
  { sym: 'ə',  cat: 'mono', ex: 'about', exPh: '/əˈbaʊt/',tip: '舌身完全放松，中部微隆，双唇自然。' },

  // 双元音 8
  { sym: 'eɪ', cat: 'di', ex: 'name', exPh: '/neɪm/', tip: '从 /e/ 滑向 /ɪ/：舌前中高 → 渐降，下颌渐闭。' },
  { sym: 'aɪ', cat: 'di', ex: 'type', exPh: '/taɪp/', tip: '从 /a/ 滑向 /ɪ/：舌身低平 → 舌前渐抬，口渐闭。' },
  { sym: 'ɔɪ', cat: 'di', ex: 'join', exPh: '/dʒɔɪn/',tip: '从 /ɔː/ 滑向 /ɪ/：舌身后缩 → 舌前抬起，唇形渐展。' },
  { sym: 'aʊ', cat: 'di', ex: 'out',  exPh: '/aʊt/',  tip: '从 /a/ 滑向 /ʊ/：口全开 → 舌后缩，双唇渐圆。' },
  { sym: 'əʊ', cat: 'di', ex: 'code', exPh: '/kəʊd/', tip: '从 /ə/ 滑向 /ʊ/：舌中微隆 → 舌后缩，双唇收圆。' },
  { sym: 'ɪə', cat: 'di', ex: 'here', exPh: '/hɪə/',  tip: '从 /ɪ/ 滑向 /ə/：舌前稍高 → 舌身放松，下颌略降。' },
  { sym: 'eə', cat: 'di', ex: 'error',exPh: '/ˈeərə/',tip: '从 /e/ 滑向 /ə/：舌前中高 → 舌中微隆，口略张大。' },
  { sym: 'ʊə', cat: 'di', ex: 'secure',exPh: '/sɪˈkjʊə/',tip: '从 /ʊ/ 滑向 /ə/：舌后缩 → 舌前渐降，唇形渐展。' },

  // 爆破音 6
  { sym: 'p', cat: 'plosive', ex: 'print', exPh: '/prɪnt/', tip: '双唇爆破清音：双唇闭合蓄压再释放，声带不振动。' },
  { sym: 'b', cat: 'plosive', ex: 'bool',  exPh: '/buːl/',  tip: '双唇爆破浊音：动作同 /p/，声带振动。' },
  { sym: 't', cat: 'plosive', ex: 'true',  exPh: '/truː/',  tip: '齿龈爆破清音：舌尖抵上齿龈突破阻碍，声带不振动。' },
  { sym: 'd', cat: 'plosive', ex: 'data',  exPh: '/ˈdeɪtə/',tip: '齿龈爆破浊音：动作同 /t/，声带振动。' },
  { sym: 'k', cat: 'plosive', ex: 'class', exPh: '/klɑːs/', tip: '软腭爆破清音：舌后隆起抵软腭放开，声带不振动。' },
  { sym: 'ɡ', cat: 'plosive', ex: 'get',   exPh: '/ɡet/',   tip: '软腭爆破浊音：动作同 /k/，声带振动。' },

  // 摩擦音 9
  { sym: 'f',  cat: 'fric', ex: 'false',  exPh: '/fɔːls/',  tip: '唇齿摩擦清音：下唇轻触上齿，气流挤出，声带不振动。' },
  { sym: 'v',  cat: 'fric', ex: 'void',   exPh: '/vɔɪd/',   tip: '唇齿摩擦浊音：动作同 /f/，声带振动。' },
  { sym: 'θ',  cat: 'fric', ex: 'thread', exPh: '/θred/',   tip: '齿间摩擦清音：舌尖伸于上下齿间摩擦，声带不振动。' },
  { sym: 'ð',  cat: 'fric', ex: 'this',   exPh: '/ðɪs/',    tip: '齿间摩擦浊音：动作同 /θ/，声带振动。' },
  { sym: 's',  cat: 'fric', ex: 'string', exPh: '/strɪŋ/',  tip: '齿龈摩擦清音：舌尖近上齿龈，气流从窄缝挤出。' },
  { sym: 'z',  cat: 'fric', ex: 'zero',   exPh: '/ˈzɪərəʊ/',tip: '齿龈摩擦浊音：动作同 /s/，声带振动。' },
  { sym: 'ʃ',  cat: 'fric', ex: 'push',   exPh: '/pʊʃ/',    tip: '硬腭摩擦清音：舌叶上抬近硬腭，双唇稍圆。' },
  { sym: 'ʒ',  cat: 'fric', ex: 'closure',exPh: '/ˈkləʊʒə/',tip: '硬腭摩擦浊音：动作同 /ʃ/，声带振动。' },
  { sym: 'h',  cat: 'fric', ex: 'hash',   exPh: '/hæʃ/',    tip: '声门摩擦清音：声门略收，气流摩擦通过。' },

  // 破擦音 2
  { sym: 'tʃ', cat: 'affric', ex: 'catch', exPh: '/kætʃ/', tip: '硬腭破擦清音：先 /t/ 再 /ʃ/，声带不振动。' },
  { sym: 'dʒ', cat: 'affric', ex: 'judge', exPh: '/dʒʌdʒ/',tip: '硬腭破擦浊音：动作同 /tʃ/，声带振动。' },

  // 鼻音 3
  { sym: 'm', cat: 'nasal', ex: 'import', exPh: '/ˈɪmpɔːt/', tip: '双唇鼻音：双唇闭合，气流从鼻腔流出，声带振动。' },
  { sym: 'n', cat: 'nasal', ex: 'none',   exPh: '/nʌn/',    tip: '齿龈鼻音：舌尖抵上齿龈，气流从鼻腔流出。' },
  { sym: 'ŋ', cat: 'nasal', ex: 'string', exPh: '/strɪŋ/',  tip: '软腭鼻音：舌后抵软腭，气流从鼻腔流出。' },

  // 其他辅音 4
  { sym: 'l', cat: 'other', ex: 'loop',    exPh: '/luːp/',     tip: '齿龈边音：舌尖抵上齿龈，气流从舌侧通过。' },
  { sym: 'r', cat: 'other', ex: 'return',  exPh: '/rɪˈtɜːn/',  tip: '齿龈近音：舌尖卷向硬腭（不接触），舌两侧收拢。' },
  { sym: 'j', cat: 'other', ex: 'yield',   exPh: '/jiːld/',    tip: '硬腭近音：舌前抬向硬腭形成窄通道，声带振动。' },
  { sym: 'w', cat: 'other', ex: 'while',   exPh: '/waɪl/',     tip: '唇软腭近音：双唇收圆前突，舌后抬向软腭。' },
];

const PHON_CATS = [
  { id: 'mono',    name: '单元音 (12)' },
  { id: 'di',      name: '双元音 (8)' },
  { id: 'plosive', name: '爆破音 (6)' },
  { id: 'fric',    name: '摩擦音 (9)' },
  { id: 'affric',  name: '破擦音 (2)' },
  { id: 'nasal',   name: '鼻音 (3)' },
  { id: 'other',   name: '其他辅音 (4)' },
];

/* ---------- 单词数据 ---------- */
/* cat 对应 WORD_CATS；code 为代码示例/说明（可选） */
const WORDS = [
  // 1. 数据类型与结构
  { word: 'integer',   ph: '/ˈɪntɪdʒər/', cn: '整数',         code: 'num = 42', cat: 'data' },
  { word: 'float',     ph: '/fləʊt/',     cn: '浮点数',       code: 'pi = 3.14', cat: 'data' },
  { word: 'boolean',   ph: '/ˈbuːliən/',  cn: '布尔值',       code: 'is_valid = True', cat: 'data' },
  { word: 'string',    ph: '/strɪŋ/',     cn: '字符串',       code: "s = 'Hello'", cat: 'data' },
  { word: 'list',      ph: '/lɪst/',      cn: '列表',         code: 'nums = [1, 2, 3]', cat: 'data' },
  { word: 'tuple',     ph: '/ˈtuːpəl/',   cn: '元组',         code: 'point = (3, 5)', cat: 'data' },
  { word: 'dict',      ph: '/dɪkt/',      cn: '字典',         code: "user = {'name': 'Alice'}", cat: 'data' },
  { word: 'set',       ph: '/set/',       cn: '集合',         code: 'unique = {1, 2, 3}', cat: 'data' },
  { word: 'frozenset', ph: '/ˈfrəʊzənset/',cn: '不可变集合',   code: 'fs = frozenset([1, 2])', cat: 'data' },
  { word: 'bytes',     ph: '/baɪts/',     cn: '字节',         code: "b = b'data'", cat: 'data' },
  { word: 'bytearray', ph: '/ˈbaɪtəreɪ/', cn: '可变字节序列', code: 'arr = bytearray(5)', cat: 'data' },
  { word: 'none',      ph: '/nʌn/',       cn: '空值',         code: 'result = None', cat: 'data' },
  { word: 'range',     ph: '/reɪndʒ/',    cn: '范围序列',     code: 'nums = range(5)', cat: 'data' },
  { word: 'slice',     ph: '/slaɪs/',     cn: '切片',         code: "s = 'hello'[1:3]", cat: 'data' },
  { word: 'iterator',  ph: '/ˈɪtəreɪtər/',cn: '迭代器',       code: 'it = iter([1, 2])', cat: 'data' },
  { word: 'generator', ph: '/ˈdʒenəreɪtər/',cn: '生成器',     code: 'def gen():\n    yield 1', cat: 'data' },
  { word: 'enumerate', ph: '/ɪˈnjuːməreɪt/',cn: '枚举',      code: 'for i, v in enumerate(lst):', cat: 'data' },
  { word: 'comprehension', ph: '/ˌkɒmprɪˈhenʃən/', cn: '推导式', code: '[x**2 for x in range(5)]', cat: 'data' },
  { word: 'lambda',    ph: '/ˈlæmdə/',    cn: '匿名函数',     code: 'f = lambda x: x * 2', cat: 'data' },
  { word: 'decorator', ph: '/ˈdekəreɪtər/',cn: '装饰器',      code: '@decorator', cat: 'data' },

  // 2. 控制流与函数
  { word: 'conditional', ph: '/kənˈdɪʃənəl/', cn: '条件语句', code: 'if x > 5:', cat: 'control' },
  { word: 'loop',        ph: '/luːp/',        cn: '循环',     code: 'while True:', cat: 'control' },
  { word: 'break',       ph: '/breɪk/',       cn: '跳出循环', code: 'break', cat: 'control' },
  { word: 'continue',    ph: '/kənˈtɪnjuː/',  cn: '跳过本次循环', code: 'continue', cat: 'control' },
  { word: 'exception',   ph: '/ɪkˈsepʃən/',   cn: '异常',     code: 'raise ValueError', cat: 'control' },
  { word: 'try',         ph: '/traɪ/',        cn: '异常捕获', code: 'try:\n    ...\nexcept:', cat: 'control' },
  { word: 'finally',     ph: '/ˈfaɪnəli/',    cn: '最终执行块', code: 'finally:\n    ...', cat: 'control' },
  { word: 'raise',       ph: '/reɪz/',        cn: '抛出异常', code: 'raise TypeError', cat: 'control' },
  { word: 'assert',      ph: '/əˈsɜːt/',      cn: '断言',     code: 'assert x > 0', cat: 'control' },
  { word: 'recursion',   ph: '/rɪˈkɜːrʒən/',  cn: '递归',     code: 'def fib(n):\n    return fib(n-1) + fib(n-2)', cat: 'control' },
  { word: 'parameter',   ph: '/pəˈræmɪtər/',  cn: '形参',     code: 'def func(param):', cat: 'control' },
  { word: 'argument',    ph: '/ˈɑːɡjumənt/',  cn: '实参',     code: 'func(arg)', cat: 'control' },
  { word: 'default',     ph: '/dɪˈfɔːlt/',    cn: '默认值',   code: 'def f(x=0):', cat: 'control' },
  { word: 'keyword',     ph: '/ˈkiːwɜːd/',    cn: '关键字参数', code: "f(name='Alice')", cat: 'control' },
  { word: 'variable',    ph: '/ˈveəriəbəl/',  cn: '变量',     code: 'count = 0', cat: 'control' },
  { word: 'scope',       ph: '/skəʊp/',       cn: '作用域',   code: 'global count', cat: 'control' },
  { word: 'closure',     ph: '/ˈkləʊʒə/',     cn: '闭包',     code: 'def outer():\n    x = 1\n    return lambda: x', cat: 'control' },
  { word: 'import',      ph: '/ɪmˈpɔːt/',     cn: '导入',     code: 'import math', cat: 'control' },
  { word: 'module',      ph: '/ˈmɒdjuːl/',    cn: '模块',     code: 'math.py', cat: 'control' },
  { word: 'package',     ph: '/ˈpækɪdʒ/',     cn: '包',       code: 'from flask import ...', cat: 'control' },

  // 3. 错误与调试
  { word: 'traceback',  ph: '/ˈtreɪsbæk/',   cn: '回溯信息', code: 'traceback.print_exc()', cat: 'debug' },
  { word: 'debug',      ph: '/diːˈbʌɡ/',     cn: '调试',     code: "import pdb; pdb.set_trace()", cat: 'debug' },
  { word: 'breakpoint', ph: '/ˈbreɪkpɔɪnt/', cn: '断点',     code: 'breakpoint()', cat: 'debug' },
  { word: 'syntax',     ph: '/ˈsɪntæks/',    cn: '语法',     code: 'SyntaxError', cat: 'debug' },
  { word: 'indent',     ph: '/ɪnˈdent/',     cn: '缩进',     code: 'IndentationError', cat: 'debug' },
  { word: 'index',      ph: '/ˈɪndeks/',     cn: '索引',     code: 'IndexError', cat: 'debug' },
  { word: 'key',        ph: '/kiː/',         cn: '键',       code: 'KeyError', cat: 'debug' },
  { word: 'type',       ph: '/taɪp/',        cn: '类型',     code: 'TypeError', cat: 'debug' },
  { word: 'value',      ph: '/ˈvæljuː/',     cn: '值',       code: 'ValueError', cat: 'debug' },
  { word: 'stack',      ph: '/stæk/',        cn: '堆栈',     code: 'traceback.format_stack()', cat: 'debug' },
  { word: 'log',        ph: '/lɒɡ/',         cn: '日志',     code: "logging.info('msg')", cat: 'debug' },
  { word: 'warning',    ph: '/ˈwɔːrnɪŋ/',   cn: '警告',     code: "warnings.warn('msg')", cat: 'debug' },
  { word: 'handle',     ph: '/ˈhændl/',      cn: '处理',     code: 'except Exception as e:', cat: 'debug' },

  // 4. 常用模块与库
  { word: 'os',            ph: '/ˌoʊˈes/',         cn: '操作系统接口', code: 'os.path.exists()', cat: 'module' },
  { word: 'sys',           ph: '/sɪs/',            cn: '系统参数',     code: 'sys.argv', cat: 'module' },
  { word: 'math',          ph: '/mæθ/',            cn: '数学运算',     code: 'math.sqrt(2)', cat: 'module' },
  { word: 'datetime',      ph: '/ˈdeɪtɪtaɪm/',     cn: '日期时间',     code: 'datetime.now()', cat: 'module' },
  { word: 'json',          ph: '/ˈdʒeɪsən/',       cn: 'JSON 处理',    code: 'json.dumps(data)', cat: 'module' },
  { word: 're',            ph: '/ˈriː/',           cn: '正则表达式',   code: "re.search(r'\\d+', s)", cat: 'module' },
  { word: 'random',        ph: '/ˈrændəm/',        cn: '随机数',       code: 'random.randint(1, 6)', cat: 'module' },
  { word: 'pickle',        ph: '/ˈpɪkəl/',         cn: '序列化',       code: 'pickle.dump(obj)', cat: 'module' },
  { word: 'csv',           ph: '/ˌsiː es ˈviː/',   cn: 'CSV 文件处理', code: 'csv.reader(f)', cat: 'module' },
  { word: 'logging',       ph: '/ˈlɒɡɪŋ/',         cn: '日志记录',     code: 'logging.basicConfig()', cat: 'module' },
  { word: 'unittest',      ph: '/ˈjuːnɪttɛst/',    cn: '单元测试',     code: 'class Test(unittest.TestCase):', cat: 'module' },
  { word: 'pytest',        ph: '/ˈpaɪtɛst/',       cn: '测试框架',     code: 'def test_func(): ...', cat: 'module' },
  { word: 'numpy',         ph: '/ˈnʌmpaɪ/',        cn: '数值计算',     code: 'import numpy as np', cat: 'module' },
  { word: 'pandas',        ph: '/ˈpændəz/',        cn: '数据分析',     code: 'pd.DataFrame(data)', cat: 'module' },
  { word: 'matplotlib',    ph: '/ˌmætplɒtˈlɪb/',    cn: '数据可视化',   code: 'plt.plot(x, y)', cat: 'module' },
  { word: 'requests',      ph: '/rɪˈkwɛsts/',      cn: 'HTTP 请求',    code: 'requests.get(url)', cat: 'module' },
  { word: 'flask',         ph: '/flɑːsk/',         cn: 'Web 框架',     code: 'app = Flask(__name__)', cat: 'module' },
  { word: 'django',        ph: '/ˈdʒæŋɡoʊ/',       cn: 'Web 框架',     code: 'python manage.py runserver', cat: 'module' },
  { word: 'asyncio',       ph: '/əˈsɪŋkioʊ/',      cn: '异步 IO',      code: 'async def main(): ...', cat: 'module' },
  { word: 'threading',     ph: '/ˈθredɪŋ/',        cn: '多线程',       code: 'thread = threading.Thread()', cat: 'module' },
  { word: 'multiprocessing', ph: '/ˌmʌltiˈprəʊsesɪŋ/', cn: '多进程',   code: 'Process(target=func)', cat: 'module' },
  { word: 'socket',        ph: '/ˈsɒkɪt/',         cn: '网络套接字',   code: 's = socket.socket()', cat: 'module' },
  { word: 'sqlite3',       ph: '/ˌsiːkwɛlˈlaɪt/',  cn: '嵌入式数据库', code: 'conn = sqlite3.connect()', cat: 'module' },
  { word: 'argparse',      ph: '/ˈɑːɡpɑːz/',       cn: '参数解析',     code: 'parser.add_argument()', cat: 'module' },
  { word: 'typing',        ph: '/ˈtaɪpɪŋ/',        cn: '类型提示',     code: 'def func() -> int:', cat: 'module' },
  { word: 'virtualenv',    ph: '/ˈvɜːtʃuəlɛnv/',    cn: '虚拟环境',     code: 'python -m venv myenv', cat: 'module' },
  { word: 'pip',           ph: '/pɪp/',            cn: '包管理工具',   code: 'pip install package', cat: 'module' },
  { word: 'wheel',         ph: '/wiːl/',           cn: '打包格式',     code: 'python setup.py bdist_wheel', cat: 'module' },
  { word: 'setuptools',    ph: '/ˈsetʌptuːlz/',    cn: '打包工具',     code: 'from setuptools import setup', cat: 'module' },
  { word: 'pdb',           ph: '/ˌpiː diː ˈbiː/',  cn: '调试器',       code: 'pdb.set_trace()', cat: 'module' },

  // 5. 面向对象编程
  { word: 'class',          ph: '/klɑːs/',          cn: '类',         code: 'class User:', cat: 'oop' },
  { word: 'object',         ph: '/ˈɒbdʒɪkt/',       cn: '对象',       code: 'obj = User()', cat: 'oop' },
  { word: 'instance',       ph: '/ˈɪnstəns/',       cn: '实例',       code: 'isinstance(obj, User)', cat: 'oop' },
  { word: 'method',         ph: '/ˈmeθəd/',         cn: '方法',       code: 'def get_name(self):', cat: 'oop' },
  { word: 'attribute',      ph: '/əˈtrɪbjuːt/',     cn: '属性',       code: 'self.name = name', cat: 'oop' },
  { word: 'inheritance',    ph: '/ɪnˈherɪtəns/',    cn: '继承',       code: 'class Admin(User):', cat: 'oop' },
  { word: 'polymorphism',   ph: '/ˌpɒliˈmɔːrfɪzəm/', cn: '多态',       code: 'def speak(animal): ...', cat: 'oop' },
  { word: 'encapsulation',  ph: '/ɪnˌkæpsjuˈleɪʃən/',cn: '封装',       code: 'self.__private_var', cat: 'oop' },
  { word: 'abstraction',    ph: '/æbˈstrækʃən/',    cn: '抽象',       code: 'from abc import ABC', cat: 'oop' },
  { word: 'interface',      ph: '/ˈɪntəfeɪs/',      cn: '接口',       code: 'class Runnable(ABC):', cat: 'oop' },
  { word: 'constructor',    ph: '/kənˈstrʌktər/',   cn: '构造方法',   code: 'def __init__(self):', cat: 'oop' },
  { word: 'destructor',     ph: '/dɪˈstrʌktər/',    cn: '析构方法',   code: 'def __del__(self):', cat: 'oop' },
  { word: 'staticmethod',   ph: '/ˈstætɪkˌmeθəd/',   cn: '静态方法',   code: '@staticmethod', cat: 'oop' },
  { word: 'classmethod',    ph: '/ˈklɑːsmeθəd/',    cn: '类方法',     code: '@classmethod', cat: 'oop' },
  { word: 'property',       ph: '/ˈprɒpəti/',       cn: '属性装饰器', code: '@property', cat: 'oop' },

  // 6. 计算机网络与硬件（交换机 switch 等）
  { word: 'switch',      ph: '/swɪtʃ/',   cn: '交换机',   code: '局域网内数据转发的网络设备', cat: 'network' },
  { word: 'router',      ph: '/ˈruːtər/',  cn: '路由器',   code: '连接不同网络、转发数据包', cat: 'network' },
  { word: 'server',      ph: '/ˈsɜːrvər/', cn: '服务器',   code: '提供服务的计算机', cat: 'network' },
  { word: 'client',      ph: '/ˈklaɪənt/', cn: '客户端',   code: '发起请求的一方', cat: 'network' },
  { word: 'gateway',     ph: '/ˈɡeɪtweɪ/', cn: '网关',     code: '网络互连的关口设备', cat: 'network' },
  { word: 'firewall',    ph: '/ˈfaɪərwɔːl/',cn: '防火墙',   code: '网络安全防护系统', cat: 'network' },
  { word: 'port',        ph: '/pɔːrt/',    cn: '端口',     code: '逻辑通信端点（如 80/443）', cat: 'network' },
  { word: 'protocol',    ph: '/ˈprəʊtəkɒl/',cn: '协议',     code: '通信双方遵守的规则', cat: 'network' },
  { word: 'packet',      ph: '/ˈpækɪt/',   cn: '数据包',   code: '网络传输的数据单元', cat: 'network' },
  { word: 'bandwidth',   ph: '/ˈbændwɪdθ/',cn: '带宽',     code: '网络最大传输速率', cat: 'network' },
  { word: 'latency',     ph: '/ˈleɪtənsi/', cn: '延迟',    code: '数据往返所需时间', cat: 'network' },
  { word: 'subnet',      ph: '/ˈsʌbnet/',  cn: '子网',     code: '从大网络划分出的网段', cat: 'network' },
  { word: 'hub',         ph: '/hʌb/',      cn: '集线器',   code: '早期共享式网络连接设备', cat: 'network' },
  { word: 'bridge',      ph: '/brɪdʒ/',    cn: '网桥',     code: '连接网络段、过滤流量', cat: 'network' },
  { word: 'domain',      ph: '/dəˈmeɪn/',  cn: '域名',     code: '网站的地址名称', cat: 'network' },
  { word: 'ip',          ph: '/ˌaɪ ˈpiː/', cn: 'IP 地址',  code: '网络设备的逻辑地址', cat: 'network' },
  { word: 'nic',         ph: '/ˌen aɪ ˈsiː/', cn: '网卡',  code: '网络接口卡 (Network Interface Card)', cat: 'network' },
];

const WORD_CATS = [
  { id: 'data',    name: '数据类型与结构', icon: '🗃️' },
  { id: 'control', name: '控制流与函数',   icon: '🔁' },
  { id: 'debug',   name: '错误与调试',     icon: '🐞' },
  { id: 'module',  name: '常用模块与库',   icon: '📦' },
  { id: 'oop',     name: '面向对象编程',   icon: '🧩' },
  { id: 'network', name: '计算机网络与硬件', icon: '🌐' },
];

/* 每日计划：默认每天学习的单词数 */
const PLAN_PER_DAY = 8;
