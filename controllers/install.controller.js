const installService = require('../services/install.service');
 async function install(req, res) {
    const installMessage= await installService.install();
     if (installMessage) {
        res.status(200).json({
            message: installMessage,
        });
    } else {        res.status(500).json({
            message: 'Installation failed',
        });
    }
 }
    module.exports = { install };