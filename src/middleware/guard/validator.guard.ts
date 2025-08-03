export async function CheckKey(key: string, device: string): Promise<boolean> {
    
    let listKey = {
      ios: ['client01-pb3TVYisCGurD08ks3YW', 'client01-E8CEA1347Dfdewsd12A5DAAAE468159CD7437'], 
      android: 'client02-WvBNMNuVBoeLAvRdcksr',
      web: 'client03-TSbs94s3q5H9PP2yNPBr'
    }

    if(device == '2'){
      if(key != listKey.android){
        return false
      }
    }else if(device == '3'){
      if(key != listKey.web){
        return false
      }
    }else{
      if(key == listKey.ios[0] || key == listKey.ios[1]){        
        return true
      }else{
        return false
      }
    }

    return true

}

export async function CheckDevice (device: string): Promise<boolean> {
    if(device.length > 1) {
      return false
    }

    const regex = new RegExp('^[1-3]+$')
    return regex.test(device)
}