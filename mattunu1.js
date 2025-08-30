
var statemap={};
var abbrmap={};
var selectedstates;
var hexmapcolorscale1;
var hexmapsvg;
var interval;
var states={};
var initialload=true;
var initiallinegraphload=true;
var oldlinechartset=new Set();
var linedata=[];
var accuratestates;
var accuratestatesboolean=false;
var stringdates=["1992","1993","1994","1995","1996","1997","1998","1999","2000","2001","2002","2003","2004","2012"
  ,"2013","2014","2015","2016","2017","2018","2019"]
var dates=[]
stringdates.forEach(function(date){
dates.push(new Date(parseInt(date),0))
})
var linechartinnerwidth=680-55-40;
var xscale=d3.scaleTime([dates[0],dates[dates.length-1]],[0,linechartinnerwidth])
var initiallineload=true;
const hexmapcolor = d3.scaleSequential(d3.interpolateBlues);
//const hexmapcolor = d3.scaleOrdinal(d3.schemeBlues[9]);
//var legend=d3.legend.scale(hexmapcolor).orient("horizontal").title("color legend")
var projection = d3.geoMercator()
.scale(550)
.translate([1335,740])
//scale->550
//translate->[1335,740]
//geoMercator
var path = d3.geoPath()
.projection(projection)

var projection2=d3.geoAlbers()
.scale(400)
.translate([305,300])
var path2=d3.geoPath()
.projection(projection2)

  var allyears=true;
var statesdata;
var financedata;
  var att1values=["Totals.Capital outlay","Details.Financial Aid.Assistance and Subsidies","Details.Miscellaneous general revenue","Details.Utilities.Utilities Current Operation","Details.Financial Aid.Cash and Securities Total"]
  var att1length=att1values.length;
  var minmapallyears={};
  var maxmapallyears={};
  // att1values.forEach(function(key){
  //   minmapallyears[key]=Number.MAX_SAFE_INTEGER;
  //   maxmapallyears[key]=-1;
  // })
  
  //console.log(att1length)
  //var minvaluesallyears={};
  //var maxvaluesallyears={};

  let coords = [];
        const lineGenerator = d3.line();

        const pointInPolygon = function (point, vs) {
           

            var x = point[0],
                y = point[1];

            var inside = false;
            for (var i = 0, j = vs.length - 1; i < vs.length; j = i++) {
                var xi = vs[i][0],
                    yi = vs[i][1];
                var xj = vs[j][0],
                    yj = vs[j][1];

                var intersect =
                    yi > y != yj > y &&
                    x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
                if (intersect) inside = !inside;
            }

            return inside;
        };

        function drawPath() {
            d3.select("#customlasso")
                .style("stroke", "black")
                .style("stroke-width", 2)
                .style("fill", "#00000054")
                .attr("d", lineGenerator(coords));
        }

        function dragStart() {
            coords = [];
            hexmapsvg.selectAll("path").each((d, i) => {
              if(d!=null){
                d3.select("#"+d.properties.iso3166_2).style("stroke", "black").style("stroke-width",1);
              }
              
            })
            
            d3.select("#customlasso").remove();
            hexmapsvg
                .append("path")
                .attr("id", "customlasso");
        }

        function dragMove(event) {
            let mouseX = event.sourceEvent.offsetX;
            let mouseY = event.sourceEvent.offsetY;
            coords.push([mouseX, mouseY]);
            drawPath();
        }

        function dragEnd() {
           selectedstates = [];
            hexmapsvg.selectAll("path").each((d, i) => {
                let point = [
                    path.centroid(d)[0],
                    path.centroid(d)[1]
                ];
                if (pointInPolygon(point, coords)) {
                    d3.select("#"+d.properties.iso3166_2).style("stroke", "gold").style("stroke-width",8);
                    selectedstates.push(d.properties.google_name.replace(" (United States)","").toUpperCase());
                }
            });
            console.log(`select: ${selectedstates}`);
            drawlinechart();
        }

        const drag = d3
            .drag()
            .on("start", dragStart)
            .on("drag", dragMove)
            .on("end", dragEnd);

Promise.all([d3.json("/maps/us.json")]).then(function([data]){
  accuratestates=topojson.feature(data,data.objects.states).features;
//console.log(accuratestates);
})
Promise.all([d3.csv("/data/finance.csv")]).then(function([data]){
//console.log(data.length);
data=data.filter(d=>d.State!="UNITED STATES")

financedata=data;
  var length=data.length;
  for(var i=0;i<length;i++){
    var state=data[i].State;
    if((data[i]["Year"] in minmapallyears)){
      att1values.forEach(function(key){
        minmapallyears[data[i]["Year"]][key]=Math.min(minmapallyears[data[i]["Year"]][key],parseInt(data[i][key]));
        maxmapallyears[data[i]["Year"]][key]=Math.max(maxmapallyears[data[i]["Year"]][key],parseInt(data[i][key]));
      })
    }
    else{
      minmapallyears[data[i]["Year"]]={};
      maxmapallyears[data[i]["Year"]]={};
      att1values.forEach(function(key){
      
        minmapallyears[data[i]["Year"]][key]=parseInt(data[i][key]);
        maxmapallyears[data[i]["Year"]][key]=parseInt(data[i][key]);
        //console.log(minmapallyears[data[i]["Year"]][key]);
      })
    }

    //console.log(state);
    if(state in states){
      // statemap[state]["Totals.Capital outlay"]+=parseInt(data[i]["Totals.Capital outlay"]);
      // statemap[state]["Details.Financial Aid.Assistance and Subsidies"]+=parseInt(data[i]["Details.Financial Aid.Assistance and Subsidies"]);
      // statemap[state]["Details.Miscellaneous general revenue"]+=parseInt(data[i]["Details.Miscellaneous general revenue"]);
      // statemap[state]["Details.Utilities.Utilities Current Operation"]+=parseInt(data[i]["Details.Utilities.Utilities Current Operation"]);
      // statemap[state]["Details.Financial Aid.Cash and Securities Total"]+=parseInt(data[i]["Details.Financial Aid.Cash and Securities Total"]);
    
      states[state]["Totals.Capital outlay"].push({"name":state ,"Year":data[i]["Year"],"value":parseInt(data[i]["Totals.Capital outlay"])});
      states[state]["Details.Financial Aid.Assistance and Subsidies"].push({"name":state ,"Year":data[i]["Year"],"value":parseInt(data[i]["Details.Financial Aid.Assistance and Subsidies"])});
      states[state]["Details.Miscellaneous general revenue"].push({"name":state ,"Year":data[i]["Year"],"value":parseInt(data[i]["Details.Miscellaneous general revenue"])});
      states[state]["Details.Utilities.Utilities Current Operation"].push({"name":state ,"Year":data[i]["Year"],"value":parseInt(data[i]["Details.Utilities.Utilities Current Operation"])});
      states[state]["Details.Financial Aid.Cash and Securities Total"].push({"name":state ,"Year":data[i]["Year"],"value":parseInt(data[i]["Details.Financial Aid.Cash and Securities Total"])});  
    }
    else{
      //statemap[state]={"Totals.Capital outlay":parseInt(data[i]["Totals.Capital outlay"]),"Details.Financial Aid.Assistance and Subsidies":parseInt(data[i]["Details.Financial Aid.Assistance and Subsidies"]),"Details.Miscellaneous general revenue":parseInt(data[i]["Details.Miscellaneous general revenue"]),"Details.Utilities.Utilities Current Operation":parseInt(data[i]["Details.Utilities.Utilities Current Operation"]),"Details.Financial Aid.Cash and Securities Total":parseInt(data[i]["Details.Financial Aid.Cash and Securities Total"])}
     //console.log(("Totals.Capital outlay" in statemap[state]))
     states[state]={};
    states[state]["Totals.Capital outlay"]=[{"name":state ,"Year":data[i]["Year"],"value":parseInt(data[i]["Totals.Capital outlay"])}];
    states[state]["Details.Financial Aid.Assistance and Subsidies"]=[{"name":state ,"Year":data[i]["Year"],"value":parseInt(data[i]["Details.Financial Aid.Assistance and Subsidies"])}];
    states[state]["Details.Miscellaneous general revenue"]=[{"name":state ,"Year":data[i]["Year"],"value":parseInt(data[i]["Details.Miscellaneous general revenue"])}];
    states[state]["Details.Utilities.Utilities Current Operation"]=[{"name":state ,"Year":data[i]["Year"],"value":parseInt(data[i]["Details.Utilities.Utilities Current Operation"])}];
    states[state]["Details.Financial Aid.Cash and Securities Total"]=[{"name":state ,"Year":data[i]["Year"],"value":parseInt(data[i]["Details.Financial Aid.Cash and Securities Total"])}];  
  }
  }
 
  // for(var aindex=0;aindex<att1length;aindex++){
  
  //   var index=0;
  //   var minvalue=0;
  //   var maxvalue=0;
  //   for(var state in statemap){
      
  //     if(index==0){
  //       minvalue=statemap[state][att1values[aindex]];
  //       maxvalue=statemap[state][att1values[aindex]];
        
  //       index++;
  //     }
  //     else{
  //       minvalue=Math.min(minvalue,statemap[state][att1values[aindex]]);
  //       maxvalue=Math.max(maxvalue,statemap[state][att1values[aindex]]);
        
  //     }
      
  //   }
  
  //   minvaluesallyears[att1values[aindex]]=minvalue;
  //   maxvaluesallyears[att1values[aindex]]=maxvalue;
  // }
  
 
  

})
// var sleep=(delay,year)=>new Promise(function(res){
//   console.log("sleep ", year);
//   setTimeout(numberchanged(year),delay)
// }) 
// async function callsleep(year){
//   await sleep(2000,year)
// }
function play(){
  var attr1=document.getElementById("attribute1")
  var attr2=document.getElementById("attribute2");
  var playbtn=document.getElementById("playbtn");
  var yearinput=document.getElementById("yearinput");
  if(playbtn.value=="play"){
    playbtn.value="pause";
    attr1.disabled=true;
    attr2.disabled=true;
    yearinput.disabled=true;
  var number=document.getElementById("yearinput").value;
  //console.log("year: ",number)
  if(number.length!=4){
    alert("Please enter a year in range 1992-2019, excluding 2005-2011");
  }
  else{
    number=parseInt(number);
    if(number<1992 || number>2019 || (number>=2005 && number<=2011)){
      alert("Please enter a year in range 1992-2019, excluding 2005-2011");
    }
    else{
      playbtn.innerText="Pause";
      var yeararray=[];
      for(var year=number;year<=2019;year++){
        if(year<2005 || year>2011){
          yeararray.push(year);
        }
      }
      var yeararrlength=yeararray.length;
      var yearindex=0;
             interval=setInterval(function(){
              if(yearindex>=yeararrlength){
                  clearInterval(interval);
                  playbtn.innerText="Play";
                  attr1.disabled=false;
                  attr2.disabled=false;
                  yearinput.disabled=false;
              }
              else{
                document.getElementById("yearinput").value=yeararray[yearindex];
                numberchanged(yeararray[yearindex]);
               
                yearindex++;
              }
          },1000);
        
      
    }
}
  }
  else{
    clearInterval(interval);
    playbtn.innerText="Play";
    playbtn.value="play";
    attr1.disabled=false;
    attr2.disabled=false;
    yearinput.disabled=false;
  }
}
// function drawaccuratemap(){
//   console.log("accurate map clicked")
//   if(accuratestatesboolean==false){
//     accuratestatesboolean=true;
//    // d3.select("#hexmap_svg").selectAll("*").remove()
//     d3.select("#hexmap_svg").selectAll("path")
//     .data(accuratestates)
//     .attr("d",path2)
//   }

// }
function drawhexmap(data,minvalue,maxvalue,statemap,update=false){
  //data= data.filter((d)=>d.iso3166_2!="DC");
  // features=data.features;
  // features=features.filter(function(d){
  //  // console.log(typeof d.properties.iso3166_2);
  //   if(d.properties.iso3166_2!="DC"){
  //     return true;
  //   }
  //   else{
  //     return false;
  //   }
  
  // })
  features=data;
  var attr1=document.getElementById("attribute1")
  var attr2=document.getElementById("attribute2");
 var attribute1=attr1.options[attr1.selectedIndex].text;
  var attribute2=parseInt(attr2.value);
  hexmapcolorscale1=d3.scaleSequential()
  .domain([minvalue,maxvalue])
  .range([hexmapcolor(0),hexmapcolor(1)])


 
 if(update==false){
    d3.select("#hexmap_svg").append("g")
  .selectAll("path")
  .data(features)
  .enter()
  .append("path")
  .attr("id",(d)=>d.properties.iso3166_2)
    .attr("fill", function(d){
  
      return colorforthisstate(d.properties.google_name,hexmapcolorscale1,statemap)
    })
    .attr("d", path)
    .attr("stroke", "black")
    .attr("stroke-width",1)
 
   
 d3.select("#hexmap_svg").append("g")
  .selectAll("labels")
  .data(features)
  .enter()
  .append("text")
        .attr("x", function(d){return path.centroid(d)[0]})
        .attr("y", function(d){return path.centroid(d)[1]})
        .text(function(d){ return d.properties.iso3166_2})
        .attr("text-anchor", "middle")
        .attr("alignment-baseline", "central")
        .style("font-size", 15)
        .style("fill", "red")
  
   
 }
 else{
  hexmapsvg.selectAll("path")
  .transition()
  .duration(500)
  .attr("fill", function(d){
   if(d!=null){
    return colorforthisstate(d.properties.google_name,hexmapcolorscale1,statemap)
   }
    
  })
 }
  // hexmapsvg.selectAll("path").transition().duration(500).each((d, i) => {
  //   if(d!=null){
  //     d3.select("#"+d.properties.iso3166_2).style("fill", function(d){
  //       return colorforthisstate(d.properties.google_name,hexmapcolorscale1,statemap);
  //     });
  //   }
    
  // })
  
 //}
Legend(hexmapcolorscale1,{
  title:attribute1,
   tickFormat: '.1s'
})
 hexmapsvg.call(drag);


   
}
function Legend(color, {
  title,
  tickSize = 6,
  width = 520, 
  height = 44 + tickSize,
  marginTop = 18,
  marginRight = 0,
  marginBottom = 16 + tickSize,
  marginLeft = 0,
  ticks = width / 64,
  tickFormat,
  tickValues
} = {}) {
  //d3.select("#hexmap_svg").selectAll("#colorlegend").selectAll("*").remove();
  function ramp(color, n = 256) {
    const canvas = document.createElement("canvas");
    canvas.width = n;
    canvas.height = 1;
    const context = canvas.getContext("2d");
    for (let i = 0; i < n; ++i) {
      context.fillStyle = color(i / (n - 1));
      context.fillRect(i, 0, 1, 1);
    }
    return canvas;
  }

  const svg = d3.select("#hexmap_svg").selectAll("#colorlegend")
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", [0, 0, width, height])
      .style("overflow", "visible")
      .style("display", "block");

  let tickAdjust = g => g.selectAll(".tick line").attr("y1", marginTop + marginBottom - height);
  let x;


   if (color.interpolator) {
   // console.log('interpolator');
    x = Object.assign(color.copy()
        .interpolator(d3.interpolateRound(marginLeft, width - marginRight)),
        {range() { return [marginLeft, width - marginRight]; }});

        d3.select("#hexmap_svg").selectAll("#colorlegend").selectAll("#image")
        // .transition()
        // .duration(500)
        .attr("x", marginLeft)
        .attr("y", marginTop)
        .attr("width", width - marginLeft - marginRight)
        .attr("height", height - marginTop - marginBottom)
        .attr("preserveAspectRatio", "none")
        .attr("xlink:href", ramp(color.interpolator()).toDataURL());

  
    if (!x.ticks) {
      if (tickValues === undefined) {
        const n = Math.round(ticks + 1);
        tickValues = d3.range(n).map(i => d3.quantile(color.domain(), i / (n - 1)));
      }
      if (typeof tickFormat !== "function") {
        tickFormat = d3.format(tickFormat === undefined ? ",f" : tickFormat);
      }
    }
  }

 

  d3.select("#hexmap_svg").selectAll("#colorlegend").selectAll("#g")
  .transition()
  .duration(500)
      .attr("transform", `translate(0,${height - marginBottom})`)
      .call(d3.axisBottom(x)
        .ticks(ticks, typeof tickFormat === "string" ? tickFormat : undefined)
        .tickFormat(typeof tickFormat === "function" ? tickFormat : undefined)
        .tickSize(tickSize)
        .tickValues(tickValues))
      .call(tickAdjust)
      //.call(g => g.select(".domain").remove())
      .call(g => g.selectAll("#text")
        .attr("x", marginLeft)
        .attr("y", marginTop + marginBottom - height - 6)
        .attr("fill", "currentColor")
        .attr("text-anchor", "start")
        .attr("font-weight", "bold")
        .attr("class", "title")
        .text(title));

  return svg.node();
}

document.addEventListener('DOMContentLoaded', function () {
//   var w = window.innerWidth;
// var h = window.innerHeight;
// console.log("screen width ",w);
// console.log("screen height ",h);
hexmapsvg=d3.select("#hexmap_svg");
    
    var attr1=document.getElementById("attribute1")
    var attr2=document.getElementById("attribute2");
   var attribute1=attr1.options[attr1.selectedIndex].text;
    var attribute2=attr2.value;
  //  console.log(hexmapsvg)
    var margin={"top":10,"bottom":10,"left":10,"right":10}
    var width=680;
    var height=600;
   // console.log(height);
    var innerwidth=width-margin.left-margin.right;
    var innerheight=height-margin.top-margin.bottom;
    //console.log(innerheight);
    
   // console.log("hi samar");

   Promise.all([ d3.json("https://raw.githubusercontent.com/holtzy/D3-graph-gallery/master/DATA/us_states_hexgrid.geojson.json")]).then(function ([data]){

//console.log("hi");
     
        statesdata=data.features.filter(function(d){
          var statename=d.properties.google_name.replace(" (United States)","").toUpperCase()
          if(!(statename in abbrmap)){
            abbrmap[statename]=d.properties.iso3166_2;
          }
          if(d.properties.iso3166_2=="DC"){
            return false;
          }
          else{
            return true;
          }
        });
        
       // drawhexmap(data,minvaluesallyears,maxvaluesallyears,statemap);
    })
    // var attr1=document.getElementById("attribute1")
    // var attribute1=attr1.options[attr1.selectedIndex].text;
    // console.log(attribute1);
//console.log(abbrmap);
 
})
function numberchanged(number=null){
  var attr1=document.getElementById("attribute1")
  var attr2=document.getElementById("attribute2");
 var attribute1=attr1.options[attr1.selectedIndex].text;
  var attribute2=parseInt(attr2.value);
  var financeyeardata=[];
  var statemap2={};
  var minvalue=Number.MAX_SAFE_INTEGER;
  var maxvalue=-1;
  if(number==null){
     number=document.getElementById("yearinput").value;
  }
  else{
    number=number+""
   // console.log(typeof number)
    //console.log("number changed called ",number);
  }
  
//  console.log(number);
// if(number.length!=4){
//   alert("Please enter a year in range 1992-2019, excluding 2005-2011");
// }
if(number.length==4){
  number=parseInt(number);
  if(number<1992 || number>2019 || (number>=2005 && number<=2011)){
    alert("Please enter a year in range 1992-2019, excluding 2005-2011");
  }
  else{
    var length=financedata.length;
    for(var i=0;i<length;i++){
      if(financedata[i]["Year"]==number){
        financeyeardata.push(financedata[i]);
      }
    }

    var length2=financeyeardata.length;
  for(var i=0;i<length2;i++){
    var state2=financeyeardata[i].State;
    //console.log(state);
    if(state2 in statemap2){
      statemap2[state2]["Details.Financial Aid.Assistance and Subsidies"]+=parseInt(financeyeardata[i]["Details.Financial Aid.Assistance and Subsidies"]);
      statemap2[state2]["Totals.Capital outlay"]+=parseInt(financeyeardata[i]["Totals.Capital outlay"]);
      statemap2[state2]["Details.Miscellaneous general revenue"]+=parseInt(financeyeardata[i]["Details.Miscellaneous general revenue"]);
      statemap2[state2]["Details.Utilities.Utilities Current Operation"]+=parseInt(financeyeardata[i]["Details.Utilities.Utilities Current Operation"]);
      statemap2[state2]["Details.Financial Aid.Cash and Securities Total"]+=parseInt(financeyeardata[i]["Details.Financial Aid.Cash and Securities Total"]);
    }
    else{
      statemap2[state2]={"Totals.Capital outlay":parseInt(financeyeardata[i]["Totals.Capital outlay"]),"Details.Financial Aid.Assistance and Subsidies":parseInt(financeyeardata[i]["Details.Financial Aid.Assistance and Subsidies"]),"Details.Miscellaneous general revenue":parseInt(financeyeardata[i]["Details.Miscellaneous general revenue"]),"Details.Utilities.Utilities Current Operation":parseInt(financeyeardata[i]["Details.Utilities.Utilities Current Operation"]),"Details.Financial Aid.Cash and Securities Total":parseInt(financeyeardata[i]["Details.Financial Aid.Cash and Securities Total"])}
     //console.log(("Totals.Capital outlay" in statemap[state]))
   
    }
  }
  if(attribute2==1){
    minvalue=minmapallyears[number][attribute1];
    maxvalue=maxmapallyears[number][attribute1];
  }
  else{
    for(var yearkey in minmapallyears){
      minvalue=Math.min(minvalue,minmapallyears[yearkey][attribute1]);
      maxvalue=Math.max(maxvalue,maxmapallyears[yearkey][attribute1]);
    }
  }

  // var minvaluesselectedyear={};
  // var maxvaluesselectedyear={};
  // for(var aindex=0;aindex<att1length;aindex++){
  
  //   var index=0;
  //   var minvalue=0;
  //   var maxvalue=0;
  //   for(var state2 in statemap2){
      
  //     if(index==0){
  //       minvalue=statemap2[state2][att1values[aindex]];
  //       maxvalue=statemap2[state2][att1values[aindex]];
        
  //       index++;
  //     }
  //     else{
  //       minvalue=Math.min(minvalue,statemap2[state2][att1values[aindex]]);
  //       maxvalue=Math.max(maxvalue,statemap2[state2][att1values[aindex]]);
        
  //     }
      
  //   }
  
  //   minvaluesselectedyear[att1values[aindex]]=minvalue;
  //   maxvaluesselectedyear[att1values[aindex]]=maxvalue;
  // }
// console.log("minvalue: ",minvalue);
// console.log("maxvalue: ",maxvalue);
  if(initialload==true){
    initialload=false;
    drawhexmap(statesdata,minvalue,maxvalue,statemap2);
  }
  else{
    
    drawhexmap(statesdata,minvalue,maxvalue,statemap2,true);
     if(initiallinegraphload!=true){
      drawverticalline()
     }
     
 
   
   // tickXAxis();
  }
 

  }
}

}
 function colorforthisstate(state,hexmapcolorscale1,statemap){
  var attr1=document.getElementById("attribute1")
  var attr2=document.getElementById("attribute2");
 var attribute1=attr1.options[attr1.selectedIndex].text;
  var attribute2=parseInt(attr2.value);
  state=state.replace(" (United States)","").toUpperCase()
if(attribute2==2){
 // console.log(minvaluesallyears)
  
  //console.log(state);
 //console.log(hexmapcolorscale1(statemap[state][attribute1]))
  return (state in statemap?(hexmapcolorscale1(statemap[state][attribute1])):"black");
}
else{
 
  return (state in statemap?(hexmapcolorscale1(statemap[state][attribute1])):"black");
}


}
function selectattribute2(){
  var attr1=document.getElementById("attribute1")
  var attr2=document.getElementById("attribute2");
  var playbtn=document.getElementById("playbtn");
 var attribute1=attr1.options[attr1.selectedIndex].text;
  var attribute2=attr2.value;
  //var attribute3=document.getElementById("yearinput");
  var yearinput=document.getElementById("yearinput").value;
  if(yearinput==null || yearinput.length!=4){
    alert("Please enter a year in range 1992-2019, excluding 2005-2011");
  }
  else{
    numberchanged();
  }
  // if(attribute2==1){
  //   attribute3.disabled=false;
  //   playbtn.disabled=false;
  //   if(attribute3.value.length>0){
  //     numberchanged()
  //   }
    
  // }
  // else{
  //   clearInterval(interval);
  //   playbtn.disabled=true;
  //  attribute3.disabled=true;
  //  drawhexmap(statesdata,minvaluesallyears,maxvaluesallyears,statemap,true);
    
  
  // }
}
function selectattribute1(){
  hexmapsvg=d3.select("#hexmap_svg");
  var attr1=document.getElementById("attribute1")
  var attr2=document.getElementById("attribute2");
 var attribute1=attr1.options[attr1.selectedIndex].text;
  var attribute2=attr2.value;
  var yearinput=document.getElementById("yearinput").value
  //console.log(attribute2);
  var minvalue=0;
    var maxvalue=0;

    
    if(yearinput==null || yearinput.length!=4){
      alert("Please enter a year in range 1992-2019, excluding 2005-2011");
    }
    else{
      numberchanged();
      if(selectedstates!=null && selectedstates.length!=0){
        drawlinechart();
      }
     
    }
  // if(attribute2==1){
  //   numberchanged()
  // }
  // else{
  //  //console.log(statesdata.features);
    
  //  drawhexmap(statesdata,minvaluesallyears,maxvaluesallyears,statemap,true);
    
  
  // }

}

function drawlinechart(){
  console.log("drawline chart called");
  var colors=d3.scaleOrdinal()
  .domain(selectedstates)
  .range(d3.schemeCategory10)


  var attr1=document.getElementById("attribute1")
    var attr2=document.getElementById("attribute2");
   var attribute1=attr1.options[attr1.selectedIndex].text;
    var attribute2=attr2.value;
  console.log("attribute: ",attribute1);
    
     // linechartsvg.selectAll("*").remove();
      var margin={"top":30,"bottom":20,"left":55,"right":40}
      var width=680;
      var height=580;
      var innerwidth=width-margin.left-margin.right;
      var innerheight=height-margin.top-margin.bottom;


var ymax=-1;
var ymin=Number.MAX_SAFE_INTEGER;
var stateslength=selectedstates.length;
for(var stateindex=0;stateindex<stateslength;stateindex++){
//linedata.push({"key":selectedstates[stateindex],"values":states[selectedstates[stateindex]][attribute1]})
states[selectedstates[stateindex]][attribute1].forEach(function(obj){
 
  ymax=Math.max(ymax,obj.value);
  ymin=Math.min(ymin,obj.value);
})
  //console.log("max: ",max);
  //console.log("min: ",min);

}
//console.log(linedata);
//console.log(linedata);
console.log("min: ",ymin);
console.log("max: ",ymax);
//console.log("dates[0]: ",dates[0]);

var yscale=d3.scaleLinear()
.domain([ymin,ymax])
.range([innerheight,0])

var formatter=d3.format('.2s')
var yaxis=d3.axisLeft(yscale).tickFormat(d=>formatter(d))
var xaxis=d3.axisBottom(xscale)



//  var line=d3.line()
//  .x(d=>xscale(new Date(parseInt(d.Year),0)))
//  .y(d=>yscale(d["value"]))

//  for(var lineindex=0;lineindex<stateslength;lineindex++){
//   linechartsvg.append("g").selectAll("path")
// .data([linedata[lineindex]])
// .join("path")
// .attr("d",line)
// .style("stroke",d=>colors(d[0].name))
// .style("stroke-width",2)
// .style('fill',"transparent")
// .attr('transform',`translate(${margin.left},${margin.top})`)


// linechartsvg.append("g").selectAll('text.label')
// .data([linedata[lineindex]])
// .join('text')
// .attr('class','label')
// .attr('x',innerwidth)
// .attr('y',d=>yscale(d[d.length-1].value))
// .attr('dy','0.35em')
// .style('fill',d=>colors(d[0].name))
// .style('font-size',12)
// .text(d=>d[0].name)
// .attr("transform",`translate(${margin.left},${margin.top})`)
//  }
if(initiallinegraphload==true){
  //initiallinegraphload=false;
  for(var stateindex=0;stateindex<stateslength;stateindex++){
    linedata.push({"key":selectedstates[stateindex],"values":states[selectedstates[stateindex]][attribute1]})
    //oldlinechartset.add(selectedstates[stateindex]);
    }
   // console.log("initialloadtrue",linedata);
  }
else{
  //console.log("linedata before: ",linedata);
  linedata=[];
  for(var stateindex=0;stateindex<stateslength;stateindex++){
    linedata.push({"key":selectedstates[stateindex],"values":states[selectedstates[stateindex]][attribute1]})
  }
  //console.log("linedata after: ",linedata);
 //linedata.pop()
  //console.log("after pop: ",linedata);
  //  console.log("old line data: ",linedata.toString());
  //   newset=new Set(selectedstates);
  //   for(var stateindex=0;stateindex<stateslength;stateindex++){
  //   if(!oldlinechartset.has(selectedstates[stateindex])){
  //     linedata.push({"key":selectedstates[stateindex],"values":states[selectedstates[stateindex]][attribute1]})
  //       oldlinechartset.add(selectedstates[stateindex])
  //   }
  //   }
  //   console.log(oldlinechartset);
  //   for(var setelement of oldlinechartset){
  //     if(!newset.has(setelement)){
  //         remove(setelement);
  //     }
  //   }
  //   oldlinechartset=newset;

   
  }
    
  // var linechartsvg=
 var linegraph=d3.select("#linechart_svg").selectAll("path")
  .data(linedata,function(d){
  //console.log("key: ",d["key"])  
  if(d!=null){
    return d.key;
  }
  
  })
.join(function(enter){
  //console.log("enter called");
return enter
.append("path")
  .attr("fill", "none")
  .attr("stroke", function(d){ return colors(d.key) })
  .attr("stroke-width", 1.5)
  .attr('transform',`translate(${margin.left},${margin.top})`)
  .attr("d",function(d){
    if(d!=null){
    return d3.line()
  .x(function(d){return xscale(new Date(parseInt(d.Year),0))})
  .y(function(d){return yscale(d["value"])})
  (d.values)
  }
})
.style("opacity",0)
  .transition()
  .duration(500)
  .style("opacity",1)
  
},
function(update){
  //console.log("update called");
  return update
    .transition()
    .duration(500)
    .attr("d",function(d){
      if(d!=null){
        return d3.line()
        .x(function(d){return xscale(new Date(parseInt(d.Year),0))})
        .y(function(d){return yscale(d["value"])})
        (d.values)
      }
      
  })
},
function(exit){
  return exit.
  transition()
  .duration(500)
  .style("opacity",0)
  .remove();
}
)

var labelposition=new Set();
d3.select("#linechart_svg")
  .selectAll('text.label')
  .data(linedata)
  .join("text")
  .attr("class","label")
  .attr('x',innerwidth)
    .attr(
      'y',
      function(d,i){
        // code to make the labels non-overlap
        var value=yscale(d.values[d.values.length-1].value);
        if(containsinvicinity(labelposition,value)){
          value+=8;
          while(containsinvicinity(labelposition,value)){
            value+=8;
          }
          addvicinity(labelposition,value);
        }
        else{
          addvicinity(labelposition,value);
         
        }
        return value;
      } 
    )
    .attr('dy', '0.35em')
    
    .style('fill', function(d){
    //  console.log("colors called ",d.key)
      return colors(d.key)
    } )
    .style('font-family', 'sans-serif')
    .style('font-size', 13)
    .text(d => abbrmap[d.key])
    .attr('transform',`translate(${margin.left},${margin.top})`)
    .style("opacity",0)
  .transition()
  .duration(500)
  .style("opacity",1)
    


  if(initiallinegraphload==true){
    initiallinegraphload=false;
    d3.select("#linechart_svg").append("g")
    .attr('class','x-axis')
    .attr('transform',`translate(${margin.left},${innerheight+margin.top})`)
    .call(xaxis)
    
    var yaxissvg=d3.select("#linechart_svg").append("g")
    .attr('class','y-axis')
    .attr('transform',`translate(${margin.left},${margin.top})`)
    .call(yaxis)

    d3.select("#linechart_svg").append("text")
    .attr("class", "x-label")
    .attr("text-anchor", "middle")
    .attr("x", innerwidth/2)
    .attr("y", innerheight+35)
    .style("font-size",11)
    .text("Years")
    .attr('transform',`translate(${margin.left},${margin.top})`)

    d3.select("#linechart_svg").append("text")
    .attr("class", "y-label")
    .attr("y",innerheight/2)
    .attr("text-anchor", "middle")
    .style("font-size",11)
    //.attr("dy", ".5em")
    .attr("transform", `translate(-250,${innerheight/2}) rotate(-90)`)
    .text(attribute1)
  }
  else{
    d3.select("#linechart_svg").selectAll("g.x-axis")
    .transition()
    .duration(500)
    .call(xaxis);

    d3.select("#linechart_svg").selectAll("g.y-axis")
    .transition()
    .duration(500)
    .call(yaxis)

    d3.select("#linechart_svg").selectAll("text.y-label")
    .transition()
    .duration(500) 
    .attr("y",innerheight/2)
    .attr("text-anchor", "middle")
    .style("font-size",11)
   // .attr("dy", ".5em")
    .attr("transform", `translate(-250,${innerheight/2}) rotate(-90)`)
    .text(attribute1)
  }


//tickXAxis()
//if(selectedstates!=null && selectedstates.length!=0){
  drawverticalline();
  
//}
d3.select("#linechart_svg")
.on("click",function(e){
  // code to translate vertical line to the clicked year on line chart

    //console.log("e_x ",e.pageX);
   // console.log("e_y ",e.pageY);
   //console.log("clicked year: ",xscale.invert(e.pageX-714-55).getYear()+1900)
   var w = window.innerWidth;
   var rem=(w-1400);
   var remby2=rem/2;
   var pos=e.pageX-remby2-700-55;
   //console.log("window_width: ",w);
   var clicked_year=xscale.invert(pos).getYear()+1900;
   if((clicked_year>=1992 && clicked_year<=2004) || (clicked_year>=2012 && clicked_year<=2019))
   {
    document.getElementById("yearinput").value=clicked_year;
    numberchanged(clicked_year);
   }
   else{
    alert("Only click on years 1992-2019 excluding 2005-2011");
   }
  
  
})

}

function addvicinity(labelposition, value){
  labelposition.add(value)
  // for(var i=value-5;i<=value+5;i++){
  //   labelposition.add(i);
  // }
  // console.log(labelposition);
}
function containsinvicinity(labelposition,value){
for(var position of labelposition){
if(Math.abs(position-value)<8){
return true;
}
}
return false;
}
function drawverticalline(){
  
  var margin={"top":30,"bottom":20,"left":55,"right":40}
  var width=680;
  var height=580;
  var innerwidth=width-margin.left-margin.right;
  var innerheight=height-margin.top-margin.bottom;
  var selecteddate=document.getElementById("yearinput").value
  var date=new Date(parseInt(selecteddate),0)
  if(initiallineload==true){
    initiallineload=false;
    var line=d3.select("#linechart_svg").append("line")
    .attr("class","vline")
    
    .attr("x1",xscale(date)+margin.left) 
    .attr("y1", margin.top)
    .attr("x2", xscale(date)+margin.left)  
    .attr("y2", height - margin.bottom)
    .style("stroke-width", 1)
    .style("stroke", "black")
    .style("fill", "none");
  }
  else{
    d3.select("#linechart_svg").select(".vline")
    .transition()
    .duration(500)
    .attr("x1",xscale(date)+margin.left) 
    .attr("y1", margin.top)
    .attr("x2", xscale(date)+margin.left)  
    .attr("y2", height - margin.bottom)
    .style("stroke-width", 1)
    .style("stroke", "black")
    .style("fill", "none");

  }

}
function remove(state){
  console.log('removing ',state);
  var length=linedata.length;
  var index;
  for(var i=0;i<length;i++){
    if(linedata[i].key==state){
      index=i;
      break;
    }
  }
  linedata.splice(index,1);
console.log("spliced_data: ",linedata);
}

function tickXAxis(innerheight){
  var margin={"top":30,"bottom":20,"left":55,"right":40}
      var width=680;
      var height=580;
      var innerwidth=width-margin.left-margin.right;
      var innerheight=height-margin.top-margin.bottom;
  d3.selectAll("g.x-axis g.tick line")
  .attr("y2",function(d){
    return -innerheight;
    // //console.log("d: ",d)
    // var selecteddate=document.getElementById("yearinput").value
    // //console.log("selecteddate string: ",selecteddate);
    // if(selecteddate!=null && selecteddate!=""){
      
    //   selecteddate=parseInt(selecteddate)-1900
    //   //console.log("d.getyear:",d.getYear())
    //   if(d.getYear()==selecteddate){
    //     return -innerheight;
    //   }
    //   else{
    //     return 5;
    //   }
    // }
    // else{
    //   return 5;
    // }
  
  })
  .style("opacity",0.3)
  // .style("opacity",function(d){
  //     var selecteddate=document.getElementById("yearinput").value
  // //console.log("selecteddate string: ",selecteddate);
  // if(selecteddate!=null && selecteddate!=""){
    
  //   selecteddate=parseInt(selecteddate)-1900
  //   //console.log("d.getyear:",d.getYear())
  //   if(d.getYear()==selecteddate){
  //     return 1;
  //   }
  //   else{
  //     return 0;
  //   }
  // }
  // else{
  //   return 0;
  // }
  // })

}



  


