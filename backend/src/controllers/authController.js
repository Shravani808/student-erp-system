const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');
const { signToken } = require('../utils/jwt');

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // #region agent log
    fetch('http://127.0.0.1:7778/ingest/7b94cca4-ac54-4374-bb20-0274c4e1d166',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c3856f'},body:JSON.stringify({sessionId:'c3856f',runId:'pre-fix',hypothesisId:'E',location:'authController.js:login-entry',message:'Login handler entered',data:{hasEmail:Boolean(email),hasPassword:Boolean(password),origin:req.headers.origin||null},timestamp:Date.now()})}).catch(()=>{});
    // #endregion

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const user = await userModel.findByEmail(email);

    if (!user) {
      // #region agent log
      fetch('http://127.0.0.1:7778/ingest/7b94cca4-ac54-4374-bb20-0274c4e1d166',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c3856f'},body:JSON.stringify({sessionId:'c3856f',runId:'pre-fix',hypothesisId:'C',location:'authController.js:user-not-found',message:'Login failed - user not found',data:{emailProvided:Boolean(email)},timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      // #region agent log
      fetch('http://127.0.0.1:7778/ingest/7b94cca4-ac54-4374-bb20-0274c4e1d166',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c3856f'},body:JSON.stringify({sessionId:'c3856f',runId:'pre-fix',hypothesisId:'C',location:'authController.js:password-mismatch',message:'Login failed - password mismatch',data:{userId:user.id},timestamp:Date.now()})}).catch(()=>{});
      // #endregion
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    // #region agent log
    fetch('http://127.0.0.1:7778/ingest/7b94cca4-ac54-4374-bb20-0274c4e1d166',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c3856f'},body:JSON.stringify({sessionId:'c3856f',runId:'pre-fix',hypothesisId:'E',location:'authController.js:login-success',message:'Login succeeded',data:{userId:user.id,role:user.role},timestamp:Date.now()})}).catch(()=>{});
    // #endregion

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    // #region agent log
    fetch('http://127.0.0.1:7778/ingest/7b94cca4-ac54-4374-bb20-0274c4e1d166',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'c3856f'},body:JSON.stringify({sessionId:'c3856f',runId:'pre-fix',hypothesisId:'D',location:'authController.js:login-error',message:'Login handler threw error',data:{errorCode:error.code||null,errorMessage:error.message},timestamp:Date.now()})}).catch(()=>{});
    // #endregion
    next(error);
  }
}

async function me(req, res, next) {
  try {
    const user = await userModel.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { login, me };
