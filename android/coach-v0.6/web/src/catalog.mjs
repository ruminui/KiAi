export const SOURCES = [
 {id:'kyokushin',name:'Kyokushin optical motion capture',url:'https://doi.org/10.1038/s41597-021-00801-5',data:'https://doi.org/10.6084/m9.figshare.13164848',scope:'37 deportistas; 1.411 archivos C3D; 3.229 ejecuciones de golpes y patadas.',license:'Artículo CC BY 4.0; verificar licencia de cada archivo antes de incorporar.',status:'Catalogado; no importado'},
 {id:'stances',name:'Fundamental karate-dō stances',url:'https://github.com/luiz-pavani/karate-stances-dataset-scripts',data:'https://doi.org/10.6084/m9.figshare.32288943',scope:'12 karatekas; 180 ensayos, tres bases, cinemática y fuerzas.',license:'Dataset CC0 según repositorio; código MIT.',status:'Catalogado; no importado'},
 {id:'mads',name:'Martial Arts, Dancing and Sports (MADS)',url:'https://visal.cs.cityu.edu.hk/research/mads/',scope:'Karate y tai chi, captura multicámara y poses sincronizadas; conjunto completo ~24 GB.',license:'Verificar términos de los datos.',status:'Catalogado; no importado'},
 {id:'taichi',name:'UMONS-TAICHI',url:'https://github.com/numediart/UMONS-TAICHI',data:'https://zenodo.org/records/2784581',scope:'2.200 muestras; 13 clases; 12 participantes.',license:'CC BY-NC-SA 4.0; investigación no comercial.',status:'Excluido del producto hasta autorización compatible'},
 {id:'mapose',name:'MA-Pose',url:'https://doi.org/10.6084/m9.figshare.30455879.v1',scope:'Secuencias de puntos corporales de 13 estilos; reconocimiento de categorías, no corrección validada.',license:'CC BY 4.0 según NLM; revisar procedencia y derechos.',status:'Catalogado; no importado'}
];
export const TECHNIQUES = [
 ['custom','Movimiento personalizado','Libre',null],
 ['gyaku','Gyaku-zuki','Karate Kyokushin','kyokushin'],
 ['mae','Mae-geri','Karate Kyokushin','kyokushin'],
 ['mawashi-low','Mawashi-geri gedan','Karate Kyokushin','kyokushin'],
 ['mawashi-high','Mawashi-geri jodan','Karate Kyokushin','kyokushin'],
 ['ushiro','Ushiro-mawashi-geri','Karate Kyokushin','kyokushin'],
 ['zen','Zenkutsu-dachi','Karate Shotokan / Gōjū-ryū','stances'],
 ['kok','Kōkutsu-dachi','Karate Shotokan','stances'],
 ['kiba','Kiba-dachi','Karate Shotokan','stances'],
 ['neko','Neko-ashi-dachi','Karate Gōjū-ryū','stances'],
 ['shiko','Shiko-dachi','Karate Gōjū-ryū','stances'],
 ['taichi-custom','Secuencia de tai chi','Tai chi','taichi'],
 ['tkd','Secuencia de taekwondo','Taekwondo','mapose'],
 ['boxing','Secuencia de boxeo','Boxeo','mapose'],
 ['kungfu','Secuencia de kung fu','Kung fu','mapose'],
 ['muay','Secuencia de muay thai','Muay thai','mapose']
];
