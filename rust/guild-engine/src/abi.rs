use std::cell::RefCell;

use crate::engine::Engine;
use crate::json::{serialize_catalog, serialize_fold, serialize_step};

thread_local! {
    static ENGINE: RefCell<Engine> = const { RefCell::new(Engine::new()) };
    static OUT_BUF: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
}

fn write_out(json: String) -> u32 {
    OUT_BUF.with(|buf| {
        let mut b = buf.borrow_mut();
        b.clear();
        b.extend_from_slice(json.as_bytes());
        b.len() as u32
    })
}

#[unsafe(no_mangle)]
pub extern "C" fn ge_reset(scenario_id: u32) -> u32 {
    let res = ENGINE.with(|eng| eng.borrow_mut().reset(scenario_id));
    write_out(serialize_step(&res))
}

#[unsafe(no_mangle)]
pub extern "C" fn ge_apply(actor_id: u32, action_id: u32) -> u32 {
    let res = ENGINE.with(|eng| eng.borrow_mut().apply(actor_id, action_id));
    write_out(serialize_step(&res))
}

#[unsafe(no_mangle)]
pub extern "C" fn ge_fold(mask: u32) -> u32 {
    write_out(serialize_fold(&Engine::fold(mask)))
}

#[unsafe(no_mangle)]
pub extern "C" fn ge_catalog() -> u32 {
    write_out(serialize_catalog())
}

#[unsafe(no_mangle)]
pub extern "C" fn ge_out_ptr() -> u32 {
    OUT_BUF.with(|buf| buf.borrow().as_ptr() as usize as u32)
}

#[unsafe(no_mangle)]
pub extern "C" fn ge_out_len() -> u32 {
    OUT_BUF.with(|buf| buf.borrow().len() as u32)
}
