package main
import("net/http/httptest";"strings";"testing")
func TestPoseRoutes(t *testing.T){
 for path,typ:=range poseAssetTypes{
  w:=httptest.NewRecorder();handler(w,httptest.NewRequest("GET","http://"+address+path,nil))
  _,e:=assets.ReadFile("app"+path)
  if e!=nil {if w.Code!=503 {t.Errorf("%s missing: %d",path,w.Code)}} else if w.Code!=200||w.Header().Get("Content-Type")!=typ {t.Errorf("%s: %d %s",path,w.Code,w.Header().Get("Content-Type"))}
 }
 for _,path:=range []string{"/pose/","/pose/package.json","/pose/../main.go"}{w:=httptest.NewRecorder();handler(w,httptest.NewRequest("GET","http://"+address+path,nil));if w.Code!=404{t.Errorf("%s: %d",path,w.Code)}}
 w:=httptest.NewRecorder();handler(w,httptest.NewRequest("GET","http://"+address+"/",nil));csp:=w.Header().Get("Content-Security-Policy");if strings.Contains(csp,"https:")||!strings.Contains(csp,"connect-src 'self';"){t.Fatal(csp)}
}
