<script>
    function tab(n) {
        ['p','b','l'].forEach(function(x) {
            document.getElementById('t'+x).classList.remove('active');
            document.getElementById('tb'+x.toUpperCase()).classList.remove('active');
        });
        document.getElementById('t'+n).classList.add('active');
        document.getElementById('tb'+n.toUpperCase()).classList.add('active');
    }

    var logEl = document.getElementById('log'), logEmpty = true;
    function lg(cls, label, msg) {
        if (logEmpty) { logEl.innerHTML = ''; logEmpty = false; }
        var t = new Date().toTimeString().slice(0,8);
        var e = document.createElement('div');
        e.className = 'log-entry';
        e.innerHTML = '<span class="lt">'+t+'</span><span class="ld '+cls+'">'+label+'</span><span class="lm">'+msg+'</span>';
        logEl.appendChild(e);
        if (logEl.children.length > 30) logEl.removeChild(logEl.children[0]);
    }
    function rv(id, s, t) { var e=document.getElementById(id); e.className='rv '+s; e.textContent=t; }

    function doGetGlobal() {
        var esp=document.getElementById('gbEsp').value.trim(), fid=document.getElementById('gbFid').value.trim();
        if (!esp||!fid) { rv('gbRes','error','enter esp and formId'); return; }
        if (!window.prisma) { rv('gbRes','error','window.prisma not available'); return; }
        rv('gbRes','waiting','…');
        lg('po','prisma→','getGlobal("'+esp+'","'+fid+'")');
        window.prisma.getGlobal(esp,fid).then(function(v) {
            if (v===null||v===undefined) { rv('gbRes','error','null — plugin absent or form not found'); lg('pi','←prisma','null'); }
            else { rv('gbRes','ok',String(v)); lg('pi','←prisma',''+v); }
        });
    }
    function doSetGlobal() {
        var esp=document.getElementById('gbEsp').value.trim(), fid=document.getElementById('gbFid').value.trim();
        var raw=document.getElementById('gbVal').value.trim(), v=parseFloat(raw);
        if (!esp||!fid||raw===''||isNaN(v)) { lg('po','prisma→','setGlobal: missing/invalid fields'); return; }
        if (!window.prisma) { lg('po','prisma→','window.prisma not available'); return; }
        lg('po','prisma→','setGlobal("'+esp+'","'+fid+'",'+v+')');
        window.prisma.setGlobal(esp,fid,v);
    }
    function doGetProp() {
        var esp=document.getElementById('gpEsp').value.trim(), fid=document.getElementById('gpFid').value.trim();
        var scr=document.getElementById('gpScript').value.trim(), prp=document.getElementById('gpProp').value.trim();
        if (!esp||!fid||!scr||!prp) { rv('gpRes','error','fill in all four fields'); return; }
        if (!window.prisma) { rv('gpRes','error','window.prisma not available'); return; }
        rv('gpRes','waiting','…');
        lg('po','prisma→','getProperty("'+esp+'","'+fid+'","'+scr+'","'+prp+'")');
        window.prisma.getProperty(esp,fid,scr,prp).then(function(v) {
            if (v===null||v===undefined) { rv('gpRes','error','null — form/script/prop not found or VM not ready'); lg('pi','←prisma','null'); }
            else { rv('gpRes','ok',String(v)); lg('pi','←prisma',''+v); }
        });
    }
    function doSetProp() {
        var esp=document.getElementById('gpEsp').value.trim(), fid=document.getElementById('gpFid').value.trim();
        var scr=document.getElementById('gpScript').value.trim(), prp=document.getElementById('gpProp').value.trim();
        var raw=document.getElementById('gpVal').value.trim();
        if (!esp||!fid||!scr||!prp||raw==='') { lg('po','prisma→','setProperty: missing fields'); return; }
        if (!window.prisma) { lg('po','prisma→','window.prisma not available'); return; }
        lg('po','prisma→','setProperty("'+esp+'","'+fid+'","'+scr+'","'+prp+'",'+raw+')');
        window.prisma.setProperty(esp,fid,scr,prp,raw);
    }

    window.init = function() {
        var badge = document.getElementById('paBadge');
        var text  = document.getElementById('paText');
        var hdr   = document.getElementById('hdr');
        if (window.prisma) {
            badge.className = 'badge badge-green';
            badge.textContent = 'AVAILABLE';
            text.textContent  = 'window.prisma injected — ready to use';
            hdr.textContent   = 'prisma ready';
        } else if (typeof window.__prisma_request === 'function') {
            // InjectBridge ran but the bridge script itself threw — check log for "bridge inject failed"
            badge.className = 'badge badge-amber';
            badge.textContent = 'INJECT ERROR';
            text.textContent  = 'window.prisma injection failed — check PrismaUI_F4.log for "bridge inject failed"';
            hdr.textContent   = 'inject error';
        } else {
            // InjectBridge never ran — PrismaUI_F4 is pre-v1.6 or not loaded
            badge.className = 'badge badge-red';
            badge.textContent = 'NOT FOUND';
            text.textContent  = 'window.prisma missing — requires PrismaUI_F4 v1.6 or later';
            hdr.textContent   = 'upgrade needed';
        }
        lg('cj','C++→JS','init() — DOM ready');
    };

    window.updateFocusLabel = function(msg) {
        var focused = msg.indexOf('Focused') !== -1;
        document.getElementById('focusLabel').textContent = msg;
        var b = document.getElementById('focusBadge');
        b.textContent = focused ? 'FOCUSED' : 'UNFOCUSED';
        b.className   = 'badge ' + (focused ? 'badge-green' : 'badge-amber');
        lg('cj','C++→JS','updateFocusLabel("'+msg+'")');
    };

    function sendMsg() {
        var val = document.getElementById('msgIn').value.trim();
        if (!val) return;
        var p = JSON.stringify({message:val});
        lg('jc','JS→C++','sendDataToF4SE('+p+')');
        window.sendDataToF4SE(p);
        document.getElementById('msgIn').value = '';
    }
    function closePanel() { lg('jc','JS→C++','requestClose()'); window.requestClose(); }
    function testConsole() {
        console.log('[PrismaUI Example] console.log test — check F4SE log');
        console.warn('[PrismaUI Example] console.warn test');
        lg('jc','JS→C++','console.log + console.warn fired');
    }

    document.getElementById('msgIn').addEventListener('keydown', function(e) {
        if (e.key === 'Enter') sendMsg();
    });