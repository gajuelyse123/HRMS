const router = require('express').Router();
const ctrl = require('../controllers/employeeController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.get('/stats', ctrl.getDashboardStats);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', adminOnly, ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
